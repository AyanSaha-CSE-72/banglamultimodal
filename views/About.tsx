import React from 'react';
import { useTheme } from '../App';
import { TEXTS } from '../constants';

const About = () => {
  const { language } = useTheme();

  return (
    <div className="max-w-2xl mx-auto py-10 space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-bangla-green to-emerald-500 bg-clip-text text-transparent">
          {language === 'BN' ? 'আমাদের সম্পর্কে' : 'About Us'}
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-lg">
          {language === 'BN' 
            ? 'প্রযুক্তির মাধ্যমে ভাষা ও তথ্যের বাধা দূর করার একটি প্রয়াস।'
            : 'An endeavor to bridge language and information gaps through technology.'}
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 space-y-6">
        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
            {language === 'BN' ? 'লক্ষ্য ও উদ্দেশ্য' : 'Mission & Vision'}
          </h3>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            {language === 'BN' 
              ? 'BanglaMultimodal-এর মূল লক্ষ্য হলো কৃত্রিম বুদ্ধিমত্তার সুফল বাংলাদেশের প্রতিটি মানুষের কাছে পৌঁছে দেওয়া। বিশেষ করে গ্রামীণ জনগোষ্ঠী এবং কৃষকদের জন্য এটি একটি সহায়ক টুল হিসেবে কাজ করবে, যা ভয়েস কমান্ড এবং ছবির মাধ্যমে তথ্য আদান-প্রদান সহজ করে তোলে।'
              : 'The primary goal of BanglaMultimodal is to bring the benefits of Artificial Intelligence to every person in Bangladesh. It serves as a supportive tool specifically for rural communities and farmers, facilitating information exchange through voice commands and images.'}
          </p>
        </div>

        <div className="pt-6 border-t border-slate-100 dark:border-slate-700">
           <p className="text-center font-bold text-bangla-green dark:text-emerald-400">
             Built by Ayan Saha
           </p>
        </div>
      </div>
    </div>
  );
};

export default About;