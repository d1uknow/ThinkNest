
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';
import { Mic, MicOff, Volume2, X, Sparkles } from 'lucide-react';
import { Button, Mascot } from '../SharedComponents';
import { ChildAgeGroup, Language } from '../../types';

// Utils for Audio handling
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const VoiceActivity: React.FC<{ ageGroup: ChildAgeGroup; language: Language; onBack: () => void }> = ({ ageGroup, language, onBack }) => {
  const [isActive, setIsActive] = useState(false);
  const [isNestySpeaking, setIsNestySpeaking] = useState(false);
  const [transcription, setTranscription] = useState<{ user: string; model: string }>({ user: '', model: '' });
  const [error, setError] = useState<string | null>(null);

  const sessionRef = useRef<any>(null);
  const audioContextsRef = useRef<{ input: AudioContext; output: AudioContext } | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);

  const startSession = async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextsRef.current = { input: inputCtx, output: outputCtx };

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsActive(true);
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob: Blob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              // Correct sessionPromise logic to avoid condition race
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
              const outCtx = audioContextsRef.current?.output;
              if (outCtx) {
                // Strict cursor logic for gapless playback
                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
                
                const audioBuffer = await decodeAudioData(decode(base64Audio), outCtx, 24000, 1);
                const source = outCtx.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outCtx.destination);
                
                source.addEventListener('ended', () => {
                  sourcesRef.current.delete(source);
                  if (sourcesRef.current.size === 0) setIsNestySpeaking(false);
                });

                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                sourcesRef.current.add(source);
                setIsNestySpeaking(true);
              }
            }

            if (message.serverContent?.inputTranscription) {
              setTranscription(prev => ({ ...prev, user: message.serverContent?.inputTranscription?.text || '' }));
            }
            if (message.serverContent?.outputTranscription) {
              setTranscription(prev => ({ ...prev, model: (prev.model + message.serverContent?.outputTranscription?.text) }));
            }
            if (message.serverContent?.turnComplete) {
              // Keep showing for 3s then clear
              setTimeout(() => setTranscription({ user: '', model: '' }), 3000);
            }

            const interrupted = message.serverContent?.interrupted;
            if (interrupted) {
              for (const source of sourcesRef.current) {
                source.stop();
              }
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setIsNestySpeaking(false);
            }
          },
          onerror: (e) => {
            console.error("Live API Error:", e);
            setError(language === Language.HINDI ? "ओह, कनेक्शन थोड़ा सुस्त हो गया है। फिर से कोशिश करते हैं!" : "Oops, connection got a little sleepy. Let's try again!");
          },
          onclose: () => {
            setIsActive(false);
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction: `You are Nesty, a warm, patient, and curious AI friend for a child aged ${ageGroup}. 
          You MUST speak only in ${language}.
          You speak simply and use fun analogies. 
          Focus on asking the child open-ended questions like "What do you think?" or "How would that feel?".
          Encourage kindness and curiosity. Keep answers relatively brief to maintain a conversation.`,
        },
      });

      sessionRef.current = await sessionPromise;
    } catch (e) {
      console.error(e);
      setError(language === Language.HINDI ? "मैं माइक्रोफ़ोन शुरू नहीं कर पाया। सुनिश्चित करें कि आप 'अनुमति दें' पर क्लिक करें!" : "I couldn't start the microphone. Make sure you click 'Allow'!");
    }
  };

  const stopSession = () => {
    if (sessionRef.current) sessionRef.current.close();
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (audioContextsRef.current) {
      audioContextsRef.current.input.close();
      audioContextsRef.current.output.close();
    }
    setIsActive(false);
    setIsNestySpeaking(false);
    nextStartTimeRef.current = 0;
  };

  useEffect(() => {
    return () => stopSession();
  }, []);

  const t = {
    ready: language === Language.HINDI ? "नेस्टी से बात करने के लिए तैयार हैं?" : "Ready to talk to Nesty?",
    listening: language === Language.HINDI ? "मैं सुन रहा हूँ... 'नमस्ते' कह कर देखें!" : "I'm listening... Try saying 'Hello'!",
    live: language === Language.HINDI ? "लाइव कनेक्शन" : "Live Connection",
    start: language === Language.HINDI ? "बात शुरू करें" : "Start Talking",
    stop: language === Language.HINDI ? "बात बंद करें" : "Stop Talking",
    quiet: language === Language.HINDI ? "जब आपके आस-पास शांति हो, तो नेस्टी सबसे अच्छा बोलता है।" : "Nesty speaks best when it's quiet around you."
  };

  return (
    <div className="fixed inset-0 bg-indigo-900/95 z-[100] flex flex-col items-center justify-between p-8 text-white animate-fade-in">
      <button onClick={onBack} className="absolute top-6 left-6 p-3 bg-white/10 rounded-full hover:bg-white/20 transition-all">
        <X size={32} />
      </button>

      <div className="flex-1 flex flex-col items-center justify-center space-y-12">
        <div className={`relative transition-all duration-500 ${isNestySpeaking ? 'scale-110' : 'scale-100'}`}>
          <Mascot mood={isNestySpeaking ? 'happy' : isActive ? 'thinking' : 'sleepy'} />
          {isActive && (
            <div className={`absolute -inset-4 border-4 border-indigo-400 rounded-full animate-ping opacity-20 ${isNestySpeaking ? 'border-fuchsia-400' : ''}`} />
          )}
        </div>

        <div className="text-center max-w-2xl px-4">
          {!isActive && !error && (
            <h2 className="text-3xl font-bold mb-4">{t.ready}</h2>
          )}
          {isActive && (
            <div className="space-y-6 animate-fade-in w-full min-w-[300px]">
              <div className="bg-indigo-800/50 p-6 rounded-3xl backdrop-blur-sm border border-white/10 min-h-[120px] flex items-center justify-center">
                <p className="text-xl italic text-indigo-100 leading-relaxed">
                  {transcription.user || transcription.model || t.listening}
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 text-indigo-300">
                <Sparkles size={20} className="animate-pulse" />
                <span className="text-sm font-medium tracking-widest uppercase">{t.live}</span>
              </div>
            </div>
          )}
          {error && <p className="text-rose-300 font-bold text-xl bg-rose-900/40 p-4 rounded-2xl">{error}</p>}
        </div>
      </div>

      <div className="pb-12 flex flex-col items-center gap-6">
        {!isActive ? (
          <Button size="lg" className="bg-fuchsia-500 hover:bg-fuchsia-600 px-12" onClick={startSession}>
            <Mic size={28} className="mr-2" /> {t.start}
          </Button>
        ) : (
          <Button size="lg" className="bg-rose-500 hover:bg-rose-600 px-12" onClick={stopSession}>
            <MicOff size={28} className="mr-2" /> {t.stop}
          </Button>
        )}
        <p className="text-indigo-200 text-sm opacity-60">{t.quiet}</p>
      </div>
    </div>
  );
};
