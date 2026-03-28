
import React from 'react';
import { BookOpen, Eye, Heart, Puzzle, MessageCircle, Mic, Gamepad2 } from 'lucide-react';
import { AppView, ChildAgeGroup, Activity, Language } from '../../types';
import { Card, Logo } from '../SharedComponents';

const translations = {
  [Language.ENGLISH]: {
    greeting: "Hello, Friend! 🌟",
    sub: "Welcome to your ThinkNest world.",
    level: "Level",
    explorer: "Explorer",
    activities: [
      { title: 'Story World', desc: 'Create your own ending!' },
      { title: 'Voice Talk', desc: 'Talk to Nesty live!' },
      { title: 'Discovery Quest', desc: 'Find hidden magic.' },
      { title: 'Care Quest', desc: 'Help friends grow.' },
      { title: 'Logic Lab', desc: 'Solve fun riddles.' },
      { title: 'Chat Box', desc: 'Ask questions!' },
      { title: 'Game Zone', desc: 'Magical mini-worlds!' },
    ]
  },
  [Language.HINDI]: {
    greeting: "नमस्ते, दोस्त! 🌟",
    sub: "आपकी थिंकनेस्ट (ThinkNest) दुनिया में आपका स्वागत है।",
    level: "स्तर",
    explorer: "खोजकर्ता",
    activities: [
      { title: 'कहानी की दुनिया', desc: 'अपना अंत स्वयं बनाएं!' },
      { title: 'आवाज से बात', desc: 'नेस्टी से लाइव बात करें!' },
      { title: 'खोज यात्रा', desc: 'छिपा हुआ जादू खोजें।' },
      { title: 'केयर क्वेस्ट', desc: 'दोस्तों को बढ़ने में मदद करें।' },
      { title: 'तर्क प्रयोगशाला', desc: 'मजेदार पहेलियाँ हल करें।' },
      { title: 'चैट बॉक्स', desc: 'सवाल पूछें!' },
      { title: 'गेम जोन', desc: 'जादुई मिनी-दुनिया!' },
    ]
  }
};

interface ChildDashboardProps {
  ageGroup: ChildAgeGroup;
  language: Language;
  onSelectActivity: (view: AppView) => void;
}

export const ChildDashboard: React.FC<ChildDashboardProps> = ({ ageGroup, language, onSelectActivity }) => {
  const t = translations[language];
  
  const ACTIVITIES: Activity[] = [
    { id: '1', title: t.activities[0].title, icon: <BookOpen size={32} />, color: 'bg-rose-100 text-rose-600', description: t.activities[0].desc, view: AppView.ACTIVITY_STORY },
    { id: '2', title: t.activities[1].title, icon: <Mic size={32} />, color: 'bg-fuchsia-100 text-fuchsia-600', description: t.activities[1].desc, view: AppView.ACTIVITY_VOICE },
    { id: '3', title: t.activities[2].title, icon: <Eye size={32} />, color: 'bg-emerald-100 text-emerald-600', description: t.activities[2].desc, view: AppView.ACTIVITY_OBSERVATION },
    { id: '4', title: t.activities[3].title, icon: <Heart size={32} />, color: 'bg-sky-100 text-sky-600', description: t.activities[3].desc, view: AppView.ACTIVITY_CARE }, 
    { id: '5', title: t.activities[4].title, icon: <Puzzle size={32} />, color: 'bg-amber-100 text-amber-600', description: t.activities[4].desc, view: AppView.ACTIVITY_BRAIN },
    { id: '6', title: t.activities[5].title, icon: <MessageCircle size={32} />, color: 'bg-violet-100 text-violet-600', description: t.activities[5].desc, view: AppView.ACTIVITY_ASK_AI },
    { id: '7', title: t.activities[6].title, icon: <Gamepad2 size={32} />, color: 'bg-indigo-100 text-indigo-600', description: t.activities[6].desc, view: AppView.ACTIVITY_GAME_ZONE },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-6">
          <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
             <Logo className="h-16 w-auto" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">{t.greeting}</h1>
            <p className="text-slate-500">{t.sub}</p>
          </div>
        </div>
        <div className="hidden md:block bg-yellow-100 px-4 py-2 rounded-full text-yellow-800 font-bold">
           {t.level}: {ageGroup} {t.explorer}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ACTIVITIES.map((activity) => (
          <button 
            key={activity.id} 
            onClick={() => onSelectActivity(activity.view)}
            className="text-left group focus:outline-none h-full"
          >
            <Card className="h-full hover:-translate-y-2 transition-transform duration-300 relative overflow-hidden">
               <div className={`absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 rounded-full opacity-10 bg-current`}></div>
               <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${activity.color}`}>
                 {activity.icon}
               </div>
               <h3 className="text-2xl font-bold text-slate-700 mb-2">{activity.title}</h3>
               <p className="text-slate-500 text-lg">{activity.description}</p>
            </Card>
          </button>
        ))}
      </div>
    </div>
  );
};
