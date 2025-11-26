import React, { useState } from 'react';
import { Sprout, Bug, Droplets, Shovel } from 'lucide-react';
import { useTheme } from '../App';
import { TEXTS } from '../constants';
import { Button } from '../components/Button';
import { generateTextResponse } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

const Farmer = () => {
  const { language } = useTheme();
  const t = TEXTS[language];
  
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTopic, setActiveTopic] = useState<string | null>(null);

  const handlePreset = async (topic: string, promptKey: string) => {
    setActiveTopic(topic);
    setLoading(true);
    setResponse(null);

    // Prompt Engineering for Rural Context
    const systemPrompt = "You are a helpful agricultural expert for rural Bangladesh. Answer in simple, clear Bangla. Keep answers actionable.";
    const userPrompt = `Give advice about ${promptKey} for a Bangladeshi farmer.`;
    
    // We pass system prompt implicitly via the first part of history or concatenation
    const finalPrompt = `${systemPrompt}\n\n${userPrompt}`;

    const result = await generateTextResponse(finalPrompt);
    setResponse(result);
    setLoading(false);
  };

  const presets = [
    { 
      id: 'crop', 
      label: t.farmer.cropAdvice, 
      icon: <Sprout size={24} />, 
      color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      prompt: "seasonal crops for current month in Bangladesh"
    },
    { 
      id: 'pest', 
      label: t.farmer.pestControl, 
      icon: <Bug size={24} />, 
      color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
      prompt: "common pest control methods for rice and vegetables natural and chemical"
    },
    { 
      id: 'soil', 
      label: t.farmer.soilHealth, 
      icon: <Shovel size={24} />, 
      color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
      prompt: "how to maintain soil health and fertilizer usage"
    },
    { 
      id: 'water', 
      label: t.farmer.irrigation, 
      icon: <Droplets size={24} />, 
      color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      prompt: "efficient irrigation techniques for dry season"
    },
  ];

  return (
    <div className="max-w-4xl mx-auto py-6 space-y-8">
      <div className="bg-bangla-green/10 dark:bg-emerald-900/20 p-6 rounded-2xl text-center border border-bangla-green/20">
        <h2 className="text-2xl font-bold text-bangla-green dark:text-emerald-400 mb-2">{t.farmer.title}</h2>
        <p className="text-slate-600 dark:text-slate-300">
          {language === 'BN' ? 'আপনার প্রয়োজনীয় বিষয়টি বেছে নিন' : 'Select a topic for advice'}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {presets.map((item) => (
          <button
            key={item.id}
            onClick={() => handlePreset(item.label, item.prompt)}
            className={`flex flex-col items-center justify-center p-6 rounded-xl border transition-all duration-200 ${
              activeTopic === item.label 
                ? 'border-bangla-green ring-2 ring-bangla-green/20 bg-white dark:bg-slate-800' 
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-bangla-green/50'
            }`}
          >
            <div className={`p-3 rounded-full mb-3 ${item.color}`}>
              {item.icon}
            </div>
            <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm md:text-base text-center">
              {item.label}
            </span>
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 md:p-8 min-h-[300px] shadow-sm border border-slate-200 dark:border-slate-700 relative">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center">
             <div className="flex flex-col items-center gap-3">
               <div className="w-8 h-8 border-4 border-bangla-green border-t-transparent rounded-full animate-spin"></div>
               <span className="text-slate-500 animate-pulse">{t.actions.thinking}</span>
             </div>
          </div>
        ) : response ? (
          <div>
            <h3 className="text-xl font-bold mb-4 text-bangla-green dark:text-emerald-400 border-b border-slate-100 dark:border-slate-700 pb-2">
              {activeTopic}
            </h3>
            <div className="prose dark:prose-invert max-w-none text-lg leading-relaxed text-slate-700 dark:text-slate-300">
              <ReactMarkdown>{response}</ReactMarkdown>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
            <Sprout size={64} className="mb-4" />
            <p>{t.farmer.placeholder}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Farmer;
