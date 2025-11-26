import React, { createContext, useContext, useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import { Language, Theme } from './types';
import Home from './views/Home';
import Chat from './views/Chat';
import Vision from './views/Vision';
import Audio from './views/Audio';
import Farmer from './views/Farmer';
import About from './views/About';

// --- Context Setup ---
interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  language: Language;
  toggleLanguage: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within a ThemeProvider");
  return context;
};

// --- App Component ---
function App() {
  // Theme State
  const [theme, setTheme] = useState<Theme>(() => {
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return Theme.DARK;
    }
    return Theme.LIGHT;
  });

  // Language State
  const [language, setLanguage] = useState<Language>(Language.BN);

  // Apply Theme Class to HTML
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === Theme.DARK) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === Theme.LIGHT ? Theme.DARK : Theme.LIGHT);
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === Language.EN ? Language.BN : Language.EN);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, language, toggleLanguage }}>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/vision" element={<Vision />} />
            <Route path="/audio" element={<Audio />} />
            <Route path="/farmer" element={<Farmer />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </Layout>
      </Router>
    </ThemeContext.Provider>
  );
}

export default App;
