import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Camera, Mic, Sprout, ArrowRight } from 'lucide-react';
import { useTheme } from '../App';
import { TEXTS } from '../constants';

const FeatureCard: React.FC<{ to: string; icon: React.ReactNode; title: string; color: string }> = ({ to, icon, title, color }) => (
  <Link to={to} className="group relative block p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
    <div className={`absolute top-0 right-0 w-24 h-24 bg-${color}-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110`} />
    <div className={`mb-4 w-12 h-12 rounded-lg ${color === 'emerald' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' : color === 'blue' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : color === 'purple' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' : 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400'} flex items-center justify-center`}>
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-2 text-slate-800 dark:text-slate-100">{title}</h3>
    <div className="flex items-center text-sm text-slate-500 dark:text-slate-400 font-medium group-hover:translate-x-1 transition-transform">
      Try Now <ArrowRight size={16} className="ml-1" />
    </div>
  </Link>
);

const Home = () => {
  const { language } = useTheme();
  const t = TEXTS[language];

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] gap-12 py-10">
      
      {/* Hero Section */}
      <div className="text-center max-w-3xl space-y-6 animate-fade-in-up">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          <span className="bg-gradient-to-r from-bangla-green to-emerald-400 bg-clip-text text-transparent">
            {t.home.welcome}
          </span>
        </h1>
        <p className="text-xl text-slate-600 dark:text-slate-300">
          {t.home.tagline}
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
        <FeatureCard 
          to="/chat" 
          icon={<MessageSquare size={24} />} 
          title={t.home.cardChat} 
          color="blue"
        />
        <FeatureCard 
          to="/vision" 
          icon={<Camera size={24} />} 
          title={t.home.cardVision} 
          color="purple"
        />
        <FeatureCard 
          to="/audio" 
          icon={<Mic size={24} />} 
          title={t.home.cardAudio} 
          color="emerald"
        />
        <FeatureCard 
          to="/farmer" 
          icon={<Sprout size={24} />} 
          title={t.home.cardFarmer} 
          color="orange"
        />
      </div>
    </div>
  );
};

export default Home;
