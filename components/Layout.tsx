
import React, { useState, useEffect } from 'react';
import { SmoothFollower } from './SmoothFollower';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMobile, setIsMobile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div className={`min-h-screen flex flex-col ${!isMobile ? 'cursor-none' : ''}`}>
      {!isMobile && <SmoothFollower />}
      <header className="bg-white/95 backdrop-blur-md border-b sticky top-0 z-50 safe-area-top">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-14 md:h-16">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 md:w-10 md:h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white">
                <i className="fas fa-leaf text-lg md:text-xl"></i>
              </div>
              <span className="text-lg md:text-xl font-bold text-gray-900 serif-font">FloraGuide</span>
            </div>
            <nav className="hidden md:flex space-x-8">
              <a href="#" className="text-emerald-600 font-medium">Home</a>
              <a href="#analyze" className="text-gray-500 hover:text-emerald-600 transition-colors">Analyze</a>
              <a href="#chat" className="text-gray-500 hover:text-emerald-600 transition-colors">Expert Chat</a>
            </nav>
            <button 
              className="md:hidden w-10 h-10 flex items-center justify-center text-gray-600"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <i className={`fas ${menuOpen ? 'fa-times' : 'fa-bars'} text-xl`}></i>
            </button>
            <button className="hidden md:block bg-emerald-600 text-white px-5 py-2 rounded-full font-medium hover:bg-emerald-700 transition-all shadow-sm hover:shadow-md active:scale-95">
              Get Started
            </button>
          </div>
        </div>
        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden bg-white border-t px-4 py-3 space-y-1 animate-in slide-in-from-top duration-200">
            <a href="#" className="block py-3 px-4 text-emerald-600 font-medium rounded-xl bg-emerald-50">Home</a>
            <a href="#analyze" onClick={() => setMenuOpen(false)} className="block py-3 px-4 text-gray-600 rounded-xl hover:bg-gray-50">Analyze Plant</a>
            <a href="#chat" onClick={() => setMenuOpen(false)} className="block py-3 px-4 text-gray-600 rounded-xl hover:bg-gray-50">Expert Chat</a>
          </div>
        )}
      </header>
      <main className="flex-grow">
        {children}
      </main>
      <footer className="bg-gray-50 border-t py-8 md:py-12 pb-20 md:pb-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex justify-center items-center gap-2 mb-3">
            <i className="fas fa-leaf text-emerald-600 text-xl md:text-2xl"></i>
            <span className="text-lg md:text-xl font-bold serif-font">FloraGuide AI</span>
          </div>
          <p className="text-gray-500 max-w-md mx-auto mb-4 text-sm md:text-base px-4">
            Empowering gardeners with AI-driven insights.
          </p>
          <div className="text-xs md:text-sm text-gray-400">
            &copy; 2024 FloraGuide AI
          </div>
        </div>
      </footer>
    </div>
  );
};
