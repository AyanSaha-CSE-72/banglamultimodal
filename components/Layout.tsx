import React from 'react';
import { NavLink } from 'react-router-dom';
import { Moon, Sun, Globe, Menu, X } from 'lucide-react';
import { useTheme } from '../App';
import { TEXTS } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { theme, toggleTheme, language, toggleLanguage } = useTheme();
  const t = TEXTS[language];
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const navLinks = [
    { to: "/", label: t.nav.home },
    { to: "/chat", label: t.nav.chat },
    { to: "/vision", label: t.nav.vision },
    { to: "/audio", label: t.nav.audio },
    { to: "/farmer", label: t.nav.farmer },
    { to: "/about", label: t.nav.about },
  ];

  return (
    <div className="flex flex-col min-h-screen font-sans">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 backdrop-blur-lg bg-white/70 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-bangla-green flex items-center justify-center text-white font-bold">
                BM
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-bangla-green to-emerald-500 bg-clip-text text-transparent">
                {t.title}
              </span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `text-sm font-medium transition-colors ${
                      isActive
                        ? "text-bangla-green dark:text-emerald-400"
                        : "text-slate-600 dark:text-slate-300 hover:text-bangla-green dark:hover:text-emerald-400"
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </div>

            {/* Controls */}
            <div className="flex items-center gap-3">
              <button
                onClick={toggleLanguage}
                className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 text-xs font-bold"
                aria-label="Toggle Language"
              >
                <Globe size={18} />
                <span>{language}</span>
              </button>
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                aria-label="Toggle Theme"
              >
                {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
              </button>
              <button
                className="md:hidden p-2"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setIsMenuOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-2 rounded-md text-base font-medium ${
                      isActive
                        ? "bg-bangla-green/10 text-bangla-green dark:text-emerald-400"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-6 mt-8">
        <div className="text-center text-slate-500 dark:text-slate-400">
          <p className="font-semibold text-bangla-green dark:text-emerald-500">
            {t.builtBy}
          </p>
          <div className="flex justify-center gap-4 mt-2 text-sm">
            <a href="#" className="hover:text-slate-800 dark:hover:text-white transition-colors">GitHub</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Facebook</a>
            <a href="#" className="hover:text-red-600 transition-colors">YouTube</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
