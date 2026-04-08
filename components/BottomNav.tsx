import React from 'react';
import { useDarkMode } from '../contexts/DarkModeContext';

interface BottomNavProps {
  activeTab: 'home' | 'scan' | 'chat' | 'garden' | 'settings';
  onTabChange: (tab: 'home' | 'scan' | 'chat' | 'garden' | 'settings') => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const { darkMode } = useDarkMode();
  
  return (
    <nav className={`fixed bottom-0 left-0 right-0 border-t z-50 safe-area-bottom ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        <button
          onClick={() => onTabChange('home')}
          className={`flex flex-col items-center justify-center w-16 h-full nav-btn-fluid ${
            activeTab === 'home' ? 'text-emerald-600' : darkMode ? 'text-gray-500' : 'text-gray-400'
          }`}
        >
          <i className={`fas fa-home text-lg ${activeTab === 'home' ? 'scale-110' : ''} transition-transform`}></i>
          <span className="text-[10px] mt-1 font-medium">Home</span>
        </button>

        <button
          onClick={() => onTabChange('garden')}
          className={`flex flex-col items-center justify-center w-16 h-full nav-btn-fluid ${
            activeTab === 'garden' ? 'text-emerald-600' : darkMode ? 'text-gray-500' : 'text-gray-400'
          }`}
        >
          <i className={`fas fa-seedling text-lg ${activeTab === 'garden' ? 'scale-110' : ''} transition-transform`}></i>
          <span className="text-[10px] mt-1 font-medium">Garden</span>
        </button>

        <button
          onClick={() => onTabChange('scan')}
          className="relative flex flex-col items-center justify-center -mt-6"
        >
          <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg fab-fluid ${
            activeTab === 'scan' 
              ? 'bg-emerald-600 shadow-emerald-200' 
              : 'bg-emerald-500 shadow-emerald-100'
          }`}>
            <i className="fas fa-camera text-white text-xl"></i>
          </div>
          <span className={`text-[10px] mt-1 font-medium ${activeTab === 'scan' ? 'text-emerald-600' : darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Scan</span>
        </button>

        <button
          onClick={() => onTabChange('chat')}
          className={`flex flex-col items-center justify-center w-16 h-full nav-btn-fluid ${
            activeTab === 'chat' ? 'text-emerald-600' : darkMode ? 'text-gray-500' : 'text-gray-400'
          }`}
        >
          <i className={`fas fa-comment-dots text-lg ${activeTab === 'chat' ? 'scale-110' : ''} transition-transform`}></i>
          <span className="text-[10px] mt-1 font-medium">Chat</span>
        </button>

        <button
          onClick={() => onTabChange('settings')}
          className={`flex flex-col items-center justify-center w-16 h-full nav-btn-fluid ${
            activeTab === 'settings' ? 'text-emerald-600' : darkMode ? 'text-gray-500' : 'text-gray-400'
          }`}
        >
          <i className={`fas fa-cog text-lg ${activeTab === 'settings' ? 'scale-110' : ''} transition-transform`}></i>
          <span className="text-[10px] mt-1 font-medium">Settings</span>
        </button>
      </div>
    </nav>
  );
};
