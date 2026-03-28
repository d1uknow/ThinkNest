
import React, { useState, useEffect, useRef } from 'react';
import { Mic, Send, RefreshCw, Volume2, Sparkles, Check, Loader2, Heart, Lightbulb, Puzzle, Star, Search, Tent, Zap, Ghost } from 'lucide-react';
import { generateDiscoveryQuest, processCareAction, generateBrainPuzzle, generateSpeech, generateStoryStarter, createChildChatSession, generateGameAsset } from '../../services/geminiService';
import { Button, Card, Mascot } from '../SharedComponents';
import { ChildAgeGroup, ChatMessage, Language } from '../../types';
import { Chat } from '@google/genai';

// --- Magical Terrarium Game Zone ---
export const GameZone: React.FC<{ ageGroup: ChildAgeGroup, language: Language, onBack: () => void }> = ({ ageGroup, language, onBack }) => {
  const [background, setBackground] = useState<string | null>(null);
  const [creatures, setCreatures] = useState<{ id: string, url: string, x: number, y: number, name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [summoning, setSummoning] = useState(false);
  const [theme, setTheme] = useState('Enchanted Forest');

  const t = {
    title: language === Language.HINDI ? "जादुई टेरारियम" : "Magical Terrarium",
    summon: language === Language.HINDI ? "नया जीव बुलाएं" : "Summon Creature",
    summoning: language === Language.HINDI ? "जादू हो रहा है..." : "Casting Magic...",
    changeTheme: language === Language.HINDI ? "दुनिया बदलें" : "Change World",
    themes: {
      forest: language === Language.HINDI ? "जादुई जंगल" : "Enchanted Forest",
      space: language === Language.HINDI ? "अंतरिक्ष गार्डन" : "Space Garden",
      underwater: language === Language.HINDI ? "पानी के नीचे का महल" : "Underwater Palace"
    }
  };

  const loadWorld = async (newTheme?: string) => {
    setLoading(true);
    const selectedTheme = newTheme || theme;
    const bg = await generateGameAsset('background', selectedTheme);
    setBackground(bg || null);
    setCreatures([]);
    setLoading(false);
  };

  useEffect(() => { loadWorld(); }, []);

  const handleSummon = async () => {
    if (creatures.length >= 5) return; // Limit for visual clarity
    setSummoning(true);
    const url = await generateGameAsset('creature', theme);
    if (url) {
      const newCreature = {
        id: Date.now().toString(),
        url,
        x: 10 + Math.random() * 70, // 10% to 80% range
        y: 40 + Math.random() * 40, // bottom half of screen
        name: 'Friend'
      };
      setCreatures([...creatures, newCreature]);
    }
    setSummoning(false);
  };

  if (loading) return <ActivityLoading message={language === Language.HINDI ? "आपकी दुनिया बनाई जा रही है..." : "Building your world..."} />;

  return (
    <div className="flex-1 flex flex-col h-full animate-fade-in relative overflow-hidden">
      {/* Game Stage */}
      <div 
        className="flex-1 relative bg-cover bg-center transition-all duration-1000 shadow-2xl overflow-hidden"
        style={{ backgroundImage: `url(${background})` }}
      >
        {/* Animated Overlay for depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
        
        {/* Glass Effect */}
        <div className="absolute inset-4 border-[16px] border-white/20 rounded-[4rem] pointer-events-none backdrop-blur-[1px]" />

        {/* Creatures Layer */}
        {creatures.map(c => (
          <div 
            key={c.id}
            className="absolute transition-all duration-500 animate-float"
            style={{ left: `${c.x}%`, top: `${c.y}%`, width: '150px', height: '150px' }}
          >
            <img src={c.url} alt="Magical Creature" className="w-full h-full object-contain drop-shadow-2xl" />
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white/90 px-3 py-1 rounded-full text-xs font-bold text-indigo-600 shadow-sm border border-indigo-100">
              {c.name}
            </div>
          </div>
        ))}

        {/* Floating Particles */}
        <div className="absolute inset-0 pointer-events-none">
           {[...Array(20)].map((_, i) => (
             <div key={i} className="absolute w-1 h-1 bg-white rounded-full animate-pulse opacity-40" 
               style={{ 
                 left: `${Math.random()*100}%`, 
                 top: `${Math.random()*100}%`, 
                 animationDelay: `${Math.random()*5}s` 
               }} 
             />
           ))}
        </div>
      </div>

      {/* UI Controls */}
      <div className="p-6 bg-white/80 backdrop-blur-md border-t border-white/40 flex flex-wrap justify-center gap-4 items-center">
        <div className="flex items-center gap-2">
           <Zap className="text-yellow-500" />
           <span className="font-bold text-slate-700">{creatures.length} / 5</span>
        </div>

        <Button 
          size="lg" 
          onClick={handleSummon} 
          disabled={summoning || creatures.length >= 5}
          className="bg-indigo-500 hover:bg-indigo-600 shadow-indigo-200"
        >
          {summoning ? <Loader2 className="animate-spin mr-2" /> : <Sparkles className="mr-2" />}
          {summoning ? t.summoning : t.summon}
        </Button>

        <div className="flex gap-2 bg-slate-100 p-1 rounded-full">
           <button onClick={() => { setTheme('Space Garden'); loadWorld('Space Garden'); }} className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${theme === 'Space Garden' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}>{t.themes.space}</button>
           <button onClick={() => { setTheme('Enchanted Forest'); loadWorld('Enchanted Forest'); }} className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${theme === 'Enchanted Forest' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}>{t.themes.forest}</button>
           <button onClick={() => { setTheme('Underwater'); loadWorld('Underwater'); }} className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${theme === 'Underwater' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}>{t.themes.underwater}</button>
        </div>
      </div>
    </div>
  );
};

// --- Discovery Quest ---
export const DiscoveryQuest: React.FC<{ ageGroup: ChildAgeGroup, language: Language, onBack: () => void }> = ({ ageGroup, language, onBack }) => {
  const [data, setData] = useState<any>(null);
  const [foundItems, setFoundItems] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const loadQuest = async () => {
    setLoading(true);
    const res = await generateDiscoveryQuest(ageGroup, language);
    setData(res);
    setFoundItems([]);
    setLoading(false);
  };

  useEffect(() => { loadQuest(); }, []);

  const toggleFound = (item: string) => {
    if (foundItems.includes(item)) return;
    setFoundItems([...foundItems, item]);
  };

  if (loading) return <ActivityLoading message={language === Language.HINDI ? "जादुई दुनिया तैयार हो रही है..." : "Preparing the magical world..."} />;

  return (
    <div className="flex-1 flex flex-col items-center p-4 max-w-5xl mx-auto space-y-6">
      <Card className="w-full relative p-0 overflow-hidden border-8 border-emerald-100 group cursor-crosshair">
        <img src={data?.imageUrl} className="w-full h-auto" alt="Discovery" />
        <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <div className="w-32 h-32 border-4 border-white rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
               <Search className="text-white" size={48} />
            </div>
        </div>
      </Card>
      
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-bold text-emerald-800">{data?.riddle}</h2>
        <div className="flex flex-wrap justify-center gap-3">
          {data?.items.map((item: string) => (
            <button 
              key={item}
              onClick={() => toggleFound(item)}
              className={`px-4 py-2 rounded-full font-bold transition-all flex items-center gap-2 ${
                foundItems.includes(item) ? 'bg-emerald-500 text-white scale-95 opacity-50' : 'bg-white text-emerald-600 shadow-md hover:scale-105'
              }`}
            >
              {foundItems.includes(item) ? <Check size={18}/> : <Star size={18}/>}
              {item}
            </button>
          ))}
        </div>
        
        {foundItems.length === data?.items.length && (
          <div className="mt-8 animate-bounce">
            <Button onClick={loadQuest}><RefreshCw className="mr-2"/> {language === Language.HINDI ? "अगली खोज!" : "Next Discovery!"}</Button>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Care Quest ---
export const CareQuest: React.FC<{ ageGroup: ChildAgeGroup, language: Language, onBack: () => void }> = ({ ageGroup, language, onBack }) => {
  const [input, setInput] = useState('');
  const [response, setResponse] = useState('');
  const [happiness, setHappiness] = useState(20);
  const [loading, setLoading] = useState(false);

  const t = {
    title: language === Language.HINDI ? "केयर क्वेस्ट: दोस्त की मदद करें" : "Care Quest: Help a Friend",
    sub: language === Language.HINDI ? "एक छोटा बीज अकेला महसूस कर रहा है। उसे कुछ प्यारा कहें।" : "A little seed is feeling lonely. Say something kind to help it grow.",
    placeholder: language === Language.HINDI ? "यहाँ अपनी दयालुता लिखें..." : "Type your kindness here...",
    seed: language === Language.HINDI ? "बीज" : "Seed",
    flower: language === Language.HINDI ? "फूल" : "Flower"
  };

  const handleAction = async () => {
    if (!input.trim()) return;
    setLoading(true);
    const res = await processCareAction(input, "lonely magical seed", language);
    setResponse(res || '');
    setHappiness(prev => Math.min(prev + 25, 100));
    setInput('');
    setLoading(false);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 max-w-2xl mx-auto space-y-8">
      <div className="relative">
         <div className="w-48 h-48 bg-sky-100 rounded-full flex items-center justify-center transition-all duration-1000 overflow-hidden">
             {happiness < 80 ? (
               <div className="text-7xl animate-pulse">🌱</div>
             ) : (
               <div className="text-8xl animate-bounce">🌸</div>
             )}
         </div>
         <div className="absolute -bottom-4 left-0 right-0 h-4 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-pink-400 transition-all duration-1000" style={{ width: `${happiness}%` }}></div>
         </div>
      </div>

      <Card className="w-full text-center bg-white/90">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">{t.title}</h2>
        <p className="text-slate-600 mb-6">{response || t.sub}</p>
        
        <div className="flex gap-2">
          <input 
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={t.placeholder}
            className="flex-1 p-3 rounded-full border-2 border-pink-100 focus:border-pink-300 outline-none"
          />
          <Button onClick={handleAction} isLoading={loading} className="bg-pink-400 hover:bg-pink-500">
            <Heart />
          </Button>
        </div>
      </Card>
    </div>
  );
};

// --- Brain Games ---
export const BrainGames: React.FC<{ ageGroup: ChildAgeGroup, language: Language, onBack: () => void }> = ({ ageGroup, language, onBack }) => {
  const [data, setData] = useState<any>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadPuzzle = async () => {
    setLoading(true);
    const res = await generateBrainPuzzle(ageGroup, language);
    setData(res);
    setShowSolution(false);
    setLoading(false);
  };

  useEffect(() => { loadPuzzle(); }, []);

  if (loading) return <ActivityLoading message={language === Language.HINDI ? "पहेली तैयार हो रही है..." : "Brewing a brain teaser..."} />;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 max-w-2xl mx-auto space-y-8">
      <div className="w-32 h-32 bg-amber-100 rounded-3xl flex items-center justify-center animate-breathe">
        <Puzzle size={64} className="text-amber-600" />
      </div>

      <Card className="w-full text-center border-b-8 border-amber-200">
        <h2 className="text-2xl font-bold text-amber-900 mb-6 italic">"{data?.puzzle}"</h2>
        
        {!showSolution ? (
          <div className="space-y-4">
            <p className="text-amber-700 font-medium">💡 {language === Language.HINDI ? "संकेत" : "Hint"}: {data?.hint}</p>
            <Button onClick={() => setShowSolution(true)} variant="secondary">
              {language === Language.HINDI ? "समाधान देखें" : "See Solution"}
            </Button>
          </div>
        ) : (
          <div className="animate-fade-in space-y-6">
            <div className="p-6 bg-amber-50 rounded-2xl border-2 border-amber-200">
               <span className="text-4xl block mb-2">🎉</span>
               <p className="text-2xl font-bold text-amber-900">{data?.solution}</p>
            </div>
            <Button onClick={loadPuzzle}><RefreshCw className="mr-2"/> {language === Language.HINDI ? "अगली पहेली" : "Next Puzzle"}</Button>
          </div>
        )}
      </Card>
    </div>
  );
};

const ActivityLoading = ({ message }: { message: string }) => (
  <div className="flex-1 flex flex-col items-center justify-center space-y-6">
    <Mascot mood="thinking" />
    <p className="text-xl font-bold text-slate-500 animate-pulse">{message}</p>
  </div>
);

// --- Shared Audio Helper ---
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) { bytes[i] = binaryString.charCodeAt(i); }
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) { channelData[i] = dataInt16[i * numChannels + channel] / 32768.0; }
  }
  return buffer;
}

export const StoryActivity: React.FC<{ ageGroup: ChildAgeGroup; language: Language; onBack: () => void }> = ({ ageGroup, language, onBack }) => {
  const [step, setStep] = useState<'read' | 'create' | 'share'>('read');
  const [prompt, setPrompt] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [canvasRef, setCanvasRef] = useState<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    generateStoryStarter(ageGroup, language).then(text => { setPrompt(text); setLoading(false); });
    return () => { if (audioCtxRef.current) audioCtxRef.current.close(); };
  }, []);

  const handleSpeak = async () => {
    if (isSpeaking) return;
    if (!audioCtxRef.current) audioCtxRef.current = new AudioContext({ sampleRate: 24000 });
    setIsSpeaking(true);
    const audioData = await generateSpeech(prompt, language);
    if (audioData) {
      const buffer = await decodeAudioData(decode(audioData), audioCtxRef.current, 24000, 1);
      const source = audioCtxRef.current.createBufferSource();
      source.buffer = buffer;
      source.connect(audioCtxRef.current.destination);
      source.onended = () => setIsSpeaking(false);
      source.start();
    } else setIsSpeaking(false);
  };

  if (loading) return <ActivityLoading message={language === Language.HINDI ? "कहानी बन रही है..." : "Building a story..."} />;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4">
      {step === 'read' ? (
        <Card className="max-w-2xl text-center space-y-6">
          <Mascot mood="happy" />
          <h2 className="text-3xl font-bold">{prompt}</h2>
          <div className="flex gap-4 justify-center">
            <Button variant="secondary" onClick={handleSpeak} isLoading={isSpeaking}><Volume2/></Button>
            <Button onClick={() => setStep('create')}><Sparkles className="mr-2"/> {language === Language.HINDI ? "बनाना शुरू करें" : "Start Creating"}</Button>
          </div>
        </Card>
      ) : (
        <div className="w-full max-w-4xl space-y-6">
           <div className="bg-white rounded-3xl h-96 shadow-inner border-4 border-dashed border-rose-200">
             <canvas ref={setCanvasRef} className="w-full h-full cursor-crosshair" />
           </div>
           <div className="flex justify-center gap-4">
              <Button onClick={() => setStep('read')} variant="ghost">Back</Button>
              <Button onClick={() => setStep('share')}>Done!</Button>
           </div>
        </div>
      )}
      {step === 'share' && <Card>Done!</Card>}
    </div>
  );
};

export const AskAIActivity: React.FC<{ ageGroup: ChildAgeGroup; language: Language }> = ({ ageGroup, language }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const chatRef = useRef<Chat | null>(null);

  useEffect(() => {
    chatRef.current = createChildChatSession(ageGroup, language);
    setMessages([{ id: '1', role: 'model', text: "Hi! Ask me anything!" }]);
  }, []);

  const send = async () => {
    if (!input.trim() || !chatRef.current) return;
    const userMsg = { id: Date.now().toString(), role: 'user' as const, text: input };
    setMessages([...messages, userMsg]);
    setInput('');
    const res = await chatRef.current.sendMessage({ message: input });
    setMessages(prev => [...prev, { id: (Date.now()+1).toString(), role: 'model', text: res.text }]);
  };

  return (
    <Card className="h-full flex flex-col">
       <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {messages.map(m => (
            <div key={m.id} className={`p-3 rounded-2xl ${m.role === 'user' ? 'bg-indigo-100 self-end' : 'bg-slate-100 self-start'}`}>{m.text}</div>
          ))}
       </div>
       <div className="flex gap-2">
         <input value={input} onChange={e => setInput(e.target.value)} className="flex-1 border p-2 rounded-xl"/>
         <Button onClick={send}><Send/></Button>
       </div>
    </Card>
  );
};
