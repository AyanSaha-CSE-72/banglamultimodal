import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Volume2, AlertCircle, Upload, FileAudio, X } from 'lucide-react';
import { useTheme } from '../App';
import { TEXTS } from '../constants';
import { Button } from '../components/Button';
import { generateTextResponse, generateSpeech, processAudioFile } from '../services/geminiService';
import { ChatBubble } from '../components/ChatBubble';
import { Message } from '../types';

const Audio = () => {
  const { language } = useTheme();
  const t = TEXTS[language];

  const [isRecording, setIsRecording] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [accumulatedTranscript, setAccumulatedTranscript] = useState('');
  
  // File Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Use a ref for the recognition instance
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      // Enable continuous to prevent stopping on pauses
      recognitionRef.current.continuous = true; 
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'bn-BD'; // Default to Bangla
    } else {
      setError("Speech recognition is not supported in this browser. Please use Chrome.");
    }
  }, []);

  const startRecording = () => {
    if (!recognitionRef.current) return;
    
    setError(null);
    setAccumulatedTranscript('');
    setIsRecording(true);
    
    try {
      recognitionRef.current.start();
    } catch (e) {
      console.error("Failed to start recognition", e);
    }

    recognitionRef.current.onresult = (event: any) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      
      // We append final results to our state
      if (final) {
        setAccumulatedTranscript(prev => prev + ' ' + final);
      } else if (interim) {
        // Optionally show interim results. 
        // For smoother UX, we might just rely on final, but showing interim is responsive.
        // We can append interim to the accumulated for display purposes if we wanted, 
        // but here we just store final to avoid duplication in the state logic.
        // To show real-time interim, we'd need a separate state or composite.
        // For simplicity and stability, we just update UI when we have accumulated text.
      }
    };

    recognitionRef.current.onerror = (event: any) => {
      console.error("Speech Recognition Error", event.error);
      if (event.error === 'not-allowed') {
         setError("Microphone permission denied.");
         setIsRecording(false);
      }
      // Don't stop on 'no-speech' if we want to keep listening, 
      // but usually the browser stops anyway. With continuous=true it's more resilient.
    };

    recognitionRef.current.onend = () => {
      // If we are still "recording" according to state, it implies the browser stopped it.
      // We can either restart it (for infinite listening) or just accept it as done.
      // For this user request, "short input" implies we should accept what we got if it was substantial,
      // OR the user manually stops. 
      
      // Logic: If user didn't click stop (isRecording is true), we might want to restart?
      // But standard UX is to stop. 
      // We'll let `stopRecording` handle the processing trigger.
      if (isRecording) {
         // Auto-restart could be done here if needed, but risky for UX. 
         // For now, we update the UI to show stopped.
         setIsRecording(false);
         // If there is text, process it.
         if (accumulatedTranscript.trim().length > 0) {
           processAudioInput(accumulatedTranscript);
         }
      }
    };
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
      
      // Delay processing slightly to ensure final results are captured
      setTimeout(() => {
        if (accumulatedTranscript.trim()) {
           processAudioInput(accumulatedTranscript);
        }
      }, 500);
    }
  };

  const processAudioInput = async (text: string) => {
    if (!text.trim()) return;

    // Add User Message
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: text,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMsg]);
    setAccumulatedTranscript('');
    setLoading(true);

    try {
      // Get AI Response
      const history = messages.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
      
      const prompt = `${text} (Reply in Bangla, keep it concise and conversational)`;
      const responseText = await generateTextResponse(prompt, history);

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, botMsg]);

      // Auto-play TTS
      playTTS(responseText);
    } catch (e) {
      console.error(e);
      setError("Failed to get response.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Audio File Upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // Check file size (approx check, e.g. 10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        setError("File too large. Please upload under 10MB.");
        return;
      }
      setSelectedFile(file);
      setError(null);
    }
  };

  const handleProcessUploadedFile = async () => {
    if (!selectedFile) return;

    // Add User Message indicating upload
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: `Uploaded Audio: ${selectedFile.name}`,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    setSelectedFile(null); // Clear selection

    try {
      const prompt = language === 'BN' 
        ? "এই অডিও ফাইলটি শুনুন এবং এর বিষয়বস্তু বাংলায় লিখুন বা প্রশ্নের উত্তর দিন।"
        : "Listen to this audio, transcribe it and answer any questions in it in Bangla.";
      
      const responseText = await processAudioFile(selectedFile, prompt);

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, botMsg]);

      playTTS(responseText);
    } catch (e) {
      console.error(e);
      setError("Failed to process audio file.");
    } finally {
      setLoading(false);
      // Reset file input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const playTTS = async (text: string) => {
    try {
      // Clean text for better speech
      const cleanText = text.replace(/[*_#`]/g, '');
      
      const audioBuffer = await generateSpeech(cleanText);
      if (audioBuffer) {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.start(0);
      } else {
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = 'bn-BD';
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.error("TTS Failed", e);
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col h-[calc(100vh-140px)]">
      
      {/* Visualizer / Status Area */}
      <div className="flex-none p-6 flex flex-col items-center justify-center bg-gradient-to-b from-emerald-50 to-white dark:from-slate-800 dark:to-slate-900 rounded-3xl mb-4 shadow-inner border border-slate-100 dark:border-slate-700 min-h-[220px] relative transition-all duration-300">
        
        {isRecording ? (
          <div className="relative animate-fade-in w-full flex flex-col items-center">
            {/* Active Recording State */}
            <div className="relative mb-4">
              <div className="w-16 h-16 rounded-full bg-red-500/20 animate-ping absolute inset-0"></div>
              <div className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center text-white shadow-xl relative z-10">
                <Mic size={28} />
              </div>
            </div>
            
            <p className="text-red-500 font-medium animate-pulse text-center mb-2">{t.actions.listening}</p>
            
            {/* Expanded Transcript Area - Reads better for long text */}
            <div className="w-full max-w-lg mt-2 bg-white/60 dark:bg-black/20 backdrop-blur-sm rounded-xl p-3 border border-slate-200 dark:border-slate-700 shadow-sm" aria-live="polite">
              {accumulatedTranscript ? (
                <p className="text-sm text-slate-700 dark:text-slate-200 text-center break-words leading-relaxed max-h-32 overflow-y-auto pr-1">
                  {accumulatedTranscript}
                </p>
              ) : (
                <p className="text-xs text-slate-400 text-center italic">
                  Listening... text will appear here.
                </p>
              )}
            </div>
          </div>
        ) : (
           <div className="text-center animate-fade-in">
             <div className="w-20 h-20 rounded-full bg-bangla-green/10 text-bangla-green dark:bg-emerald-900/30 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
               <Volume2 size={32} />
             </div>
             <p className="text-slate-500 dark:text-slate-400 text-sm">
               {language === 'BN' ? 'কথা বলুন বা অডিও ফাইল আপলোড করুন' : 'Speak or Upload Audio'}
             </p>
           </div>
        )}

        {error && (
          <div className="absolute top-4 flex items-center gap-2 text-red-500 text-xs bg-red-50 dark:bg-red-900/20 px-3 py-1 rounded-full border border-red-100 dark:border-red-900/50">
            <AlertCircle size={12} />
            {error}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-4 mb-4">
        {/* Record Button */}
        <div className="flex justify-center">
          <Button 
            onClick={isRecording ? stopRecording : startRecording}
            variant={isRecording ? 'danger' : 'primary'}
            className={`rounded-full w-16 h-16 !p-0 shadow-xl transition-all duration-300 ${isRecording ? 'scale-110 ring-4 ring-red-500/20' : 'hover:scale-110'}`}
          >
            {isRecording ? <Square fill="currentColor" size={24} /> : <Mic size={28} />}
          </Button>
        </div>

        {/* Upload Section */}
        <div className="flex items-center justify-center gap-3">
            <input 
              type="file" 
              accept="audio/*"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />
            
            {!selectedFile ? (
              <Button 
                variant="secondary" 
                onClick={() => fileInputRef.current?.click()}
                className="text-sm py-2 px-4 rounded-full"
                icon={<Upload size={16} />}
              >
                {language === 'BN' ? 'অডিও ফাইল' : 'Upload Audio'}
              </Button>
            ) : (
              <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 shadow-sm">
                <FileAudio size={18} className="text-bangla-green" />
                <span className="text-sm font-medium truncate max-w-[180px]">{selectedFile.name}</span>
                <button 
                  onClick={() => { setSelectedFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} 
                  className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-500 hover:text-red-500 rounded-full transition-colors"
                >
                  <X size={16} />
                </button>
                <div className="w-px h-4 bg-slate-300 dark:bg-slate-600 mx-1"></div>
                <button 
                   onClick={handleProcessUploadedFile} 
                   className="text-xs font-bold text-bangla-green hover:text-emerald-700 uppercase tracking-wide"
                >
                  Process
                </button>
              </div>
            )}
        </div>
      </div>

      {/* Conversation Area */}
      <div className="flex-grow overflow-y-auto space-y-4 px-2 scrollbar-hide pb-4 rounded-xl bg-slate-50/50 dark:bg-slate-900/20 border-t border-slate-100 dark:border-slate-800">
        {messages.map(msg => (
          <ChatBubble 
            key={msg.id} 
            message={msg} 
            onPlayAudio={(text) => playTTS(text)} 
          />
        ))}
        {loading && (
          <div className="flex justify-start px-4 pt-4">
             <div className="flex items-center gap-2 text-slate-400 text-sm">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                <span className="ml-2">Thinking...</span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

    </div>
  );
};

export default Audio;