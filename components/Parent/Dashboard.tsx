
import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Activity, Shield, MessageSquare, Sparkles, LogOut, ChevronLeft } from 'lucide-react';
import { askParentAssistant } from '../../services/geminiService';
import { Button, Card } from '../SharedComponents';
import { Language } from '../../types';

interface ParentDashboardProps {
  language: Language;
  onBack?: () => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({ language, onBack }) => {
  const [activeTab, setActiveTab] = useState<'insights' | 'assistant' | 'controls'>('insights');
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const t = {
    title: language === Language.HINDI ? "पैरेंट डैशबोर्ड" : "Parent Dashboard",
    sub: language === Language.HINDI ? "अंतर्दृष्टि और विकास ट्रैकिंग (गैर-प्रतिस्पर्धी)" : "Insights & Growth tracking (Non-competitive)",
    insights: language === Language.HINDI ? "अंतर्दृष्टि" : "Insights",
    aiGuide: language === Language.HINDI ? "AI मार्गदर्शक" : "AI Guide",
    controls: language === Language.HINDI ? "नियंत्रण" : "Controls",
    weekly: language === Language.HINDI ? "साप्ताहिक गतिविधि संतुलन" : "Weekly Activity Balance",
    growth: language === Language.HINDI ? "समग्र विकास" : "Holistic Growth",
    askTitle: language === Language.HINDI ? "AI शिक्षाविद से पूछें" : "Ask the AI Pedagogue",
    askSub: language === Language.HINDI ? "अपने बच्चे की भावनात्मक और रचनात्मक यात्रा का समर्थन करने के बारे में सलाह लें।" : "Get advice on how to support your child's emotional and creative journey.",
    getAdvice: language === Language.HINDI ? "सलाह लें" : "Get Advice",
    suggestion: language === Language.HINDI ? "सुझाव" : "Suggestion",
    placeholder: language === Language.HINDI ? "उदा: 'मेरा बच्चा पहेलियों से निराश लग रहा है। मैं उन्हें कैसे प्रोत्साहित कर सकता हूँ?'" : "e.g., 'My child seems frustrated with puzzles. How can I encourage them?'",
    safety: language === Language.HINDI ? "सामग्री और सुरक्षा" : "Content & Safety",
    tone: language === Language.HINDI ? "बोलने का लहजा" : "Tone of Voice",
    ytFilter: language === Language.HINDI ? "YouTube सुरक्षा फ़िल्टर" : "YouTube Safety Filter",
    sendMessage: language === Language.HINDI ? "संदेश भेजें" : "Send a Message",
    msgPlaceholder: language === Language.HINDI ? "उनके डैशबोर्ड पर दिखने के लिए एक नोट लिखें..." : "Write a note to appear on their dashboard...",
    back: language === Language.HINDI ? "मुख्य पृष्ठ" : "Back to Home"
  };

  const handleAskAI = async () => {
    if(!aiQuery.trim()) return;
    setLoadingAi(true);
    const response = await askParentAssistant(aiQuery, language);
    setAiResponse(response);
    setLoadingAi(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <header className="max-w-6xl mx-auto mb-8 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-4">
          {onBack && (
            <button 
              onClick={onBack}
              className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500"
              title={t.back}
            >
              <ChevronLeft size={28} />
            </button>
          )}
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800">{t.title}</h1>
            <p className="text-slate-500">{t.sub}</p>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
            <Button variant={activeTab === 'insights' ? 'primary' : 'ghost'} onClick={() => setActiveTab('insights')} size="sm">
               <Activity className="mr-2" size={18}/> {t.insights}
            </Button>
            <Button variant={activeTab === 'assistant' ? 'primary' : 'ghost'} onClick={() => setActiveTab('assistant')} size="sm">
               <Sparkles className="mr-2" size={18}/> {t.aiGuide}
            </Button>
            <Button variant={activeTab === 'controls' ? 'primary' : 'ghost'} onClick={() => setActiveTab('controls')} size="sm">
               <Shield className="mr-2" size={18}/> {t.controls}
            </Button>
            {onBack && (
              <Button variant="outline" onClick={onBack} size="sm" className="hidden md:flex">
                 <LogOut className="mr-2" size={18}/> {t.back}
              </Button>
            )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto">
        {activeTab === 'insights' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <h3 className="text-xl font-bold mb-4 text-slate-700">{t.weekly}</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { name: 'Mon', creativity: 4, empathy: 3 },
                    { name: 'Tue', creativity: 5, empathy: 5 },
                    { name: 'Wed', creativity: 3, empathy: 6 },
                    { name: 'Thu', creativity: 6, empathy: 4 },
                    { name: 'Fri', creativity: 5, empathy: 7 },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip cursor={{fill: '#f1f5f9'}} />
                    <Bar dataKey="creativity" fill="#FDBA74" radius={[4, 4, 0, 0]} name="Creativity" />
                    <Bar dataKey="empathy" fill="#7DD3FC" radius={[4, 4, 0, 0]} name="Empathy" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <h3 className="text-xl font-bold mb-4 text-slate-700">{t.growth}</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={[
                    { subject: 'Empathy', A: 120, fullMark: 150 },
                    { subject: 'Creativity', A: 98, fullMark: 150 },
                    { subject: 'Logic', A: 86, fullMark: 150 },
                    { subject: 'Focus', A: 99, fullMark: 150 },
                    { subject: 'Curiosity', A: 85, fullMark: 150 },
                  ]}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="subject" />
                    <PolarRadiusAxis />
                    <Radar name="Child" dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'assistant' && (
           <div className="max-w-2xl mx-auto space-y-6">
              <Card className="bg-indigo-600 text-white">
                 <h2 className="text-2xl font-bold mb-2">{t.askTitle}</h2>
                 <p className="opacity-90">{t.askSub}</p>
              </Card>

              <div className="bg-white rounded-2xl shadow-lg p-6">
                 <textarea 
                   className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none h-32"
                   placeholder={t.placeholder}
                   value={aiQuery}
                   onChange={(e) => setAiQuery(e.target.value)}
                 />
                 <div className="mt-4 flex justify-end">
                    <Button onClick={handleAskAI} isLoading={loadingAi}>
                       {t.getAdvice}
                    </Button>
                 </div>
              </div>

              {aiResponse && (
                <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-indigo-500 animate-fade-in">
                   <h3 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
                     <Sparkles size={18} /> {t.suggestion}
                   </h3>
                   <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{aiResponse}</p>
                </div>
              )}
           </div>
        )}

        {activeTab === 'controls' && (
            <div className="grid gap-6">
               <Card>
                  <h3 className="text-xl font-bold text-slate-800 mb-4">{t.safety}</h3>
                  <div className="space-y-4">
                     <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <span>{t.tone}</span>
                        <select className="bg-white border p-2 rounded">
                           <option>Calm & Encouraging</option>
                           <option>Playful & Energetic</option>
                           <option>Curious & Inquisitive</option>
                        </select>
                     </div>
                     <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <span>{t.ytFilter}</span>
                        <div className="w-12 h-6 bg-green-500 rounded-full relative cursor-pointer"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div></div>
                     </div>
                  </div>
               </Card>
               <Card>
                  <h3 className="text-xl font-bold text-slate-800 mb-4">{t.sendMessage}</h3>
                  <div className="flex gap-2">
                     <input type="text" placeholder={t.msgPlaceholder} className="flex-1 border p-3 rounded-lg" />
                     <Button><MessageSquare size={18} /></Button>
                  </div>
               </Card>
            </div>
        )}
      </main>
    </div>
  );
};
