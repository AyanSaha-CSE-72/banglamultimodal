import React, { useState } from 'react';
import { Upload, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useTheme } from '../App';
import { TEXTS } from '../constants';
import { Button } from '../components/Button';
import { analyzeImage } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

const Vision = () => {
  const { language } = useTheme();
  const t = TEXTS[language];
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setResult('');
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setLoading(true);
    // Determine prompt based on language
    const prompt = language === 'BN' 
      ? "এই ছবিটি বিশ্লেষণ করুন এবং এতে কী আছে তা বিস্তারিত বাংলায় বলুন। যদি কোনো লেখা থাকে, তবে তা বের করুন (OCR)।"
      : "Analyze this image and describe what's in it in detail. Perform OCR if there is any text.";

    const analysis = await analyzeImage(selectedFile, prompt);
    setResult(analysis);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{t.home.cardVision}</h2>
        <p className="text-slate-600 dark:text-slate-400">
          {language === 'BN' ? 'ছবি আপলোড করুন এবং এআই এর মাধ্যমে বিস্তারিত জানুন।' : 'Upload an image to get object detection and OCR extraction.'}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Upload Section */}
        <div className="flex flex-col gap-4">
          <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-2xl p-8 flex flex-col items-center justify-center min-h-[300px] bg-slate-50 dark:bg-slate-800/50 transition-colors hover:border-bangla-green dark:hover:border-emerald-500 relative">
            
            {preview ? (
              <img src={preview} alt="Preview" className="max-h-[250px] rounded-lg shadow-md object-contain" />
            ) : (
              <div className="text-center text-slate-400">
                <ImageIcon size={48} className="mx-auto mb-2" />
                <p>No image selected</p>
              </div>
            )}
            
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleFileChange} 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>

          <Button 
            onClick={handleAnalyze} 
            disabled={!selectedFile || loading}
            className="w-full py-3"
            icon={loading ? <Loader2 className="animate-spin" /> : <Upload size={20} />}
          >
            {loading ? t.actions.analyzing : t.actions.upload}
          </Button>
        </div>

        {/* Result Section */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 h-full min-h-[300px] overflow-y-auto">
          <h3 className="text-lg font-semibold mb-4 border-b pb-2 dark:border-slate-700 dark:text-white">Analysis Result</h3>
          
          {loading ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
            </div>
          ) : result ? (
             <div className="prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300">
               <ReactMarkdown>{result}</ReactMarkdown>
             </div>
          ) : (
            <p className="text-slate-400 italic text-sm">
              {language === 'BN' ? 'ফলাফল এখানে দেখানো হবে...' : 'Results will appear here...'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Vision;
