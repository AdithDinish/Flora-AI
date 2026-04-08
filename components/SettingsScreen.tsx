import React, { useState } from 'react';
import { useDarkMode } from '../contexts/DarkModeContext';

interface SettingsScreenProps {
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onBack }) => {
  const [notifications, setNotifications] = useState(true);
  const { darkMode, toggleDarkMode } = useDarkMode();
  const [plantReminders, setPlantReminders] = useState(true);

  const Toggle: React.FC<{ enabled: boolean; onChange: () => void }> = ({ enabled, onChange }) => (
    <button
      onClick={onChange}
      className={`w-12 h-7 rounded-full relative toggle-fluid ${enabled ? 'bg-emerald-500' : darkMode ? 'bg-gray-600' : 'bg-gray-300'}`}
    >
      <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow ${enabled ? 'left-6' : 'left-1'}`} />
    </button>
  );

  return (
    <div className={`min-h-screen pb-24 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 pt-12 pb-6 px-5">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack} 
            className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center btn-icon-fluid"
          >
            <i className="fas fa-arrow-left text-white"></i>
          </button>
          <h1 className="text-white font-bold text-lg">Settings</h1>
        </div>
      </div>

      <div className="px-5 pt-5">
        {/* Profile Section */}
        <div className={`rounded-2xl p-4 shadow-sm mb-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${darkMode ? 'bg-emerald-900' : 'bg-emerald-100'}`}>
              <i className="fas fa-user text-emerald-600 text-2xl"></i>
            </div>
            <div className="flex-1">
              <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Plant Lover</h3>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Free Plan</p>
            </div>
            <button className={`w-10 h-10 rounded-full flex items-center justify-center ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
              <i className={`fas fa-pen text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}></i>
            </button>
          </div>
        </div>

        {/* Preferences */}
        <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 px-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Preferences</h3>
        <div className={`rounded-2xl shadow-sm mb-4 overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <div className={`flex items-center justify-between p-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${darkMode ? 'bg-blue-900' : 'bg-blue-100'}`}>
                <i className="fas fa-bell text-blue-600 text-sm"></i>
              </div>
              <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Notifications</span>
            </div>
            <Toggle enabled={notifications} onChange={() => setNotifications(!notifications)} />
          </div>
          
          <div className={`flex items-center justify-between p-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${darkMode ? 'bg-purple-900' : 'bg-purple-100'}`}>
                <i className="fas fa-moon text-purple-600 text-sm"></i>
              </div>
              <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Dark Mode</span>
            </div>
            <Toggle enabled={darkMode} onChange={toggleDarkMode} />
          </div>

          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${darkMode ? 'bg-emerald-900' : 'bg-emerald-100'}`}>
                <i className="fas fa-clock text-emerald-600 text-sm"></i>
              </div>
              <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Plant Care Reminders</span>
            </div>
            <Toggle enabled={plantReminders} onChange={() => setPlantReminders(!plantReminders)} />
          </div>
        </div>

        {/* General */}
        <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 px-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>General</h3>
        <div className={`rounded-2xl shadow-sm mb-4 overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <button className={`w-full flex items-center justify-between p-4 border-b settings-item-fluid ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${darkMode ? 'bg-orange-900' : 'bg-orange-100'}`}>
                <i className="fas fa-language text-orange-600 text-sm"></i>
              </div>
              <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Language</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>English</span>
              <i className={`fas fa-chevron-right text-sm ${darkMode ? 'text-gray-600' : 'text-gray-300'}`}></i>
            </div>
          </button>

          <button className={`w-full flex items-center justify-between p-4 border-b settings-item-fluid ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${darkMode ? 'bg-teal-900' : 'bg-teal-100'}`}>
                <i className="fas fa-ruler text-teal-600 text-sm"></i>
              </div>
              <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Units</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Metric</span>
              <i className={`fas fa-chevron-right text-sm ${darkMode ? 'text-gray-600' : 'text-gray-300'}`}></i>
            </div>
          </button>

          <button className={`w-full flex items-center justify-between p-4 settings-item-fluid`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${darkMode ? 'bg-pink-900' : 'bg-pink-100'}`}>
                <i className="fas fa-palette text-pink-600 text-sm"></i>
              </div>
              <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>App Icon</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Default</span>
              <i className={`fas fa-chevron-right text-sm ${darkMode ? 'text-gray-600' : 'text-gray-300'}`}></i>
            </div>
          </button>
        </div>

        {/* Support */}
        <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 px-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Support</h3>
        <div className={`rounded-2xl shadow-sm mb-4 overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <button className={`w-full flex items-center justify-between p-4 border-b settings-item-fluid ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${darkMode ? 'bg-cyan-900' : 'bg-cyan-100'}`}>
                <i className="fas fa-question-circle text-cyan-600 text-sm"></i>
              </div>
              <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Help Center</span>
            </div>
            <i className={`fas fa-chevron-right text-sm ${darkMode ? 'text-gray-600' : 'text-gray-300'}`}></i>
          </button>

          <button className={`w-full flex items-center justify-between p-4 border-b settings-item-fluid ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${darkMode ? 'bg-indigo-900' : 'bg-indigo-100'}`}>
                <i className="fas fa-envelope text-indigo-600 text-sm"></i>
              </div>
              <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Contact Us</span>
            </div>
            <i className={`fas fa-chevron-right text-sm ${darkMode ? 'text-gray-600' : 'text-gray-300'}`}></i>
          </button>

          <button className={`w-full flex items-center justify-between p-4 settings-item-fluid`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${darkMode ? 'bg-yellow-900' : 'bg-yellow-100'}`}>
                <i className="fas fa-star text-yellow-600 text-sm"></i>
              </div>
              <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Rate App</span>
            </div>
            <i className={`fas fa-chevron-right text-sm ${darkMode ? 'text-gray-600' : 'text-gray-300'}`}></i>
          </button>
        </div>

        {/* About */}
        <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 px-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>About</h3>
        <div className={`rounded-2xl shadow-sm mb-4 overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <button className={`w-full flex items-center justify-between p-4 border-b settings-item-fluid ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                <i className={`fas fa-shield-alt text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}></i>
              </div>
              <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Privacy Policy</span>
            </div>
            <i className={`fas fa-chevron-right text-sm ${darkMode ? 'text-gray-600' : 'text-gray-300'}`}></i>
          </button>

          <button className={`w-full flex items-center justify-between p-4 border-b settings-item-fluid ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                <i className={`fas fa-file-alt text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}></i>
              </div>
              <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Terms of Service</span>
            </div>
            <i className={`fas fa-chevron-right text-sm ${darkMode ? 'text-gray-600' : 'text-gray-300'}`}></i>
          </button>

          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${darkMode ? 'bg-emerald-900' : 'bg-emerald-100'}`}>
                <i className="fas fa-info-circle text-emerald-600 text-sm"></i>
              </div>
              <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>Version</span>
            </div>
            <span className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>1.0.0</span>
          </div>
        </div>

        {/* Logout */}
        <button className={`w-full rounded-2xl p-4 shadow-sm flex items-center justify-center gap-2 text-red-500 font-medium mb-6 btn-fluid ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <i className="fas fa-sign-out-alt"></i>
          <span>Sign Out</span>
        </button>

        {/* Footer */}
        <div className="text-center pb-4">
          <div className="flex items-center justify-center gap-2 mb-2">
            <i className="fas fa-leaf text-emerald-600"></i>
            <span className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>FloraGuide AI</span>
          </div>
          <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Made with 💚 for plant lovers</p>
        </div>
      </div>
    </div>
  );
};
