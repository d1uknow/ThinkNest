
import React, { useState } from 'react';
import { AppRole, AppView, ChildAgeGroup, Language } from './types';
import { Card, BackButton, Logo } from './components/SharedComponents';
import { ChildDashboard } from './components/Child/Dashboard';
import { StoryActivity, AskAIActivity, DiscoveryQuest, CareQuest, BrainGames, GameZone } from './components/Child/Activities';
import { VoiceActivity } from './components/Child/VoiceActivity';
import { ParentDashboard } from './components/Parent/Dashboard';
import { Globe, User, Baby, ArrowRight, Home } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.LANDING);
  const [ageGroup, setAgeGroup] = useState<ChildAgeGroup>(ChildAgeGroup.LITTLE);
  const [language, setLanguage] = useState<Language>(Language.ENGLISH);

  const handleChildStart = () => setView(AppView.CHILD_AGE_SELECT);
  const handleParentStart = () => setView(AppView.PARENT_DASHBOARD);
  const handleAgeSelect = (age: ChildAgeGroup) => {
    setAgeGroup(age);
    setView(AppView.CHILD_DASHBOARD);
  };

  const renderContent = () => {
    switch (view) {
      case AppView.LANDING:
        return (
          <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-sky-50 to-white relative overflow-hidden">
            <div className="absolute top-4 right-4 z-10">
               <button onClick={() => setLanguage(prev => prev === Language.ENGLISH ? Language.HINDI : Language.ENGLISH)}
                 className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm font-bold">
                 <Globe size={18} /> {language}
               </button>
            </div>
            <div className="text-center z-10 mb-12">
               <Logo className="h-48 md:h-64 animate-breathe" />
               <h1 className="text-4xl font-bold text-slate-800">ThinkNest</h1>
               <p className="text-xl text-slate-600 italic">"Learning beyond answers"</p>
            </div>
            <div className="flex flex-col md:flex-row gap-8 w-full max-w-4xl px-4">
              <button onClick={handleChildStart} className="flex-1 group">
                <Card className="h-64 flex flex-col items-center justify-center gap-4 hover:bg-yellow-50 transition-all">
                   <Baby size={40} className="text-yellow-600" />
                   <span className="text-2xl font-bold">{language === Language.HINDI ? "मैं बच्चा हूँ" : "I'm a Child"}</span>
                </Card>
              </button>
              <button onClick={handleParentStart} className="flex-1 group">
                <Card className="h-64 flex flex-col items-center justify-center gap-4 hover:bg-indigo-50 transition-all">
                   <User size={40} className="text-indigo-600" />
                   <span className="text-2xl font-bold">{language === Language.HINDI ? "माता-पिता" : "Parent"}</span>
                </Card>
              </button>
            </div>
          </div>
        );

      case AppView.CHILD_AGE_SELECT:
        return (
          <div className="min-h-screen bg-sky-50 flex flex-col items-center justify-center p-4">
            <BackButton onClick={() => setView(AppView.LANDING)} />
            <h2 className="text-3xl font-bold text-sky-900 mb-12">
              {language === Language.HINDI ? "आपकी उम्र क्या है?" : "How old are you?"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
              {[
                { age: ChildAgeGroup.LITTLE, label: language === Language.HINDI ? '4-7 साल' : '4-7 Years', color: 'bg-green-100 text-green-700', icon: '🌱' },
                { age: ChildAgeGroup.MIDDLE, label: language === Language.HINDI ? '8-11 साल' : '8-11 Years', color: 'bg-blue-100 text-blue-700', icon: '🌈' },
                { age: ChildAgeGroup.TEEN, label: language === Language.HINDI ? '12-14 साल' : '12-14 Years', color: 'bg-purple-100 text-purple-700', icon: '🚀' },
              ].map((item) => (
                <button key={item.age} onClick={() => handleAgeSelect(item.age)} className="group focus:outline-none">
                  <Card className={`h-64 flex flex-col items-center justify-center gap-6 border-4 border-transparent hover:border-white transition-all shadow-lg ${item.color}`}>
                    <span className="text-6xl group-hover:scale-125 transition-transform duration-300">{item.icon}</span>
                    <span className="text-2xl font-bold">{item.label}</span>
                  </Card>
                </button>
              ))}
            </div>
          </div>
        );

      case AppView.CHILD_DASHBOARD:
        return (
          <div className="min-h-screen bg-slate-50">
            <BackButton onClick={() => setView(AppView.CHILD_AGE_SELECT)} />
            <ChildDashboard ageGroup={ageGroup} language={language} onSelectActivity={setView} />
          </div>
        );

      case AppView.ACTIVITY_STORY:
        return <ActivityContainer onBack={() => setView(AppView.CHILD_DASHBOARD)}><StoryActivity ageGroup={ageGroup} language={language} onBack={() => setView(AppView.CHILD_DASHBOARD)} /></ActivityContainer>;
      case AppView.ACTIVITY_OBSERVATION:
        return <ActivityContainer onBack={() => setView(AppView.CHILD_DASHBOARD)}><DiscoveryQuest ageGroup={ageGroup} language={language} onBack={() => setView(AppView.CHILD_DASHBOARD)} /></ActivityContainer>;
      case AppView.ACTIVITY_CARE:
        return <ActivityContainer onBack={() => setView(AppView.CHILD_DASHBOARD)}><CareQuest ageGroup={ageGroup} language={language} onBack={() => setView(AppView.CHILD_DASHBOARD)} /></ActivityContainer>;
      case AppView.ACTIVITY_BRAIN:
        return <ActivityContainer onBack={() => setView(AppView.CHILD_DASHBOARD)}><BrainGames ageGroup={ageGroup} language={language} onBack={() => setView(AppView.CHILD_DASHBOARD)} /></ActivityContainer>;
      case AppView.ACTIVITY_ASK_AI:
        return <ActivityContainer onBack={() => setView(AppView.CHILD_DASHBOARD)}><AskAIActivity ageGroup={ageGroup} language={language} /></ActivityContainer>;
      case AppView.ACTIVITY_VOICE:
        return <VoiceActivity ageGroup={ageGroup} language={language} onBack={() => setView(AppView.CHILD_DASHBOARD)} />;
      case AppView.ACTIVITY_GAME_ZONE:
        return <ActivityContainer onBack={() => setView(AppView.CHILD_DASHBOARD)}><GameZone ageGroup={ageGroup} language={language} onBack={() => setView(AppView.CHILD_DASHBOARD)} /></ActivityContainer>;
      case AppView.PARENT_DASHBOARD:
        return (
          <div className="min-h-screen bg-slate-50 relative">
            <BackButton onClick={() => setView(AppView.LANDING)} />
            <ParentDashboard language={language} onBack={() => setView(AppView.LANDING)} />
          </div>
        );
      default: return null;
    }
  };

  return <div className="font-sans">{renderContent()}</div>;
};

const ActivityContainer: React.FC<{children: React.ReactNode, onBack: () => void}> = ({children, onBack}) => (
  <div className="min-h-screen bg-paper p-4 relative flex flex-col">
    <BackButton onClick={onBack} />
    <div className="pt-16 flex-1 flex flex-col">{children}</div>
  </div>
);

export default App;
