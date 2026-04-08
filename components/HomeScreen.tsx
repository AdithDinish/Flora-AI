import React, { useState, useEffect } from 'react';
import { PlantResult, TrackedPlant } from '../types';
import { useDarkMode } from '../contexts/DarkModeContext';
import { getStoredPlants } from './GardenScreen';

interface HomeScreenProps {
  onScanClick: () => void;
  onChatClick: () => void;
  recentResult: PlantResult | null;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onScanClick, onChatClick, recentResult }) => {
  const { darkMode } = useDarkMode();
  const [trackedPlants, setTrackedPlants] = useState<TrackedPlant[]>([]);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    setTrackedPlants(getStoredPlants());
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  const plantsNeedingCare = trackedPlants.filter(p => 
    ['needs-attention', 'struggling', 'critical'].includes(p.currentHealth)
  ).length;

  return (
    <div className={`min-h-screen pb-24 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className={`pt-12 pb-20 px-5 relative ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="relative z-10">
          <div className="flex items-center mb-8">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${darkMode ? 'bg-emerald-900/50' : 'bg-white shadow-sm border border-emerald-100'}`}>
                <i className="fas fa-leaf text-emerald-500 text-xl"></i>
              </div>
              <div>
                <span className={`text-xs font-medium uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>FloraGuide</span>
                <p className={`font-bold text-lg -mt-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>AI Plant Care</p>
              </div>
            </div>
          </div>
          
          <div className="mb-2">
            <span className={`text-sm font-medium ${darkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>{greeting} 🌿</span>
          </div>
          <h1 className={`text-3xl font-bold leading-tight ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            What will you<br/>discover today?
          </h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-5 -mt-8 relative z-20">
        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {/* Scan Card */}
          <div 
            onClick={onScanClick}
            className={`rounded-3xl p-5 cursor-pointer card-fluid relative overflow-hidden shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}
          >
            <div className="absolute -right-4 -bottom-4 text-6xl opacity-5">🌸</div>
            <div className="relative z-10">
              <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center mb-4">
                <i className="fas fa-camera text-emerald-500 text-xl"></i>
              </div>
              <h3 className={`font-semibold text-lg mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Identify</h3>
              <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Scan any plant</p>
            </div>
          </div>

          {/* Chat Card */}
          <div 
            onClick={onChatClick}
            className={`rounded-3xl p-5 cursor-pointer card-fluid relative overflow-hidden shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}
          >
            <div className="absolute -right-4 -bottom-4 text-6xl opacity-5">💬</div>
            <div className="relative z-10">
              <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center mb-4">
                <i className="fas fa-comments text-purple-500 text-xl"></i>
              </div>
              <h3 className={`font-semibold text-lg mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Ask Flora</h3>
              <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>AI plant expert</p>
            </div>
          </div>
        </div>

        {/* Garden Summary Card */}
        <div className={`rounded-3xl p-5 mb-6 shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${darkMode ? 'bg-emerald-900/50' : 'bg-emerald-100'}`}>
                <i className="fas fa-seedling text-emerald-500 text-xl"></i>
              </div>
              <div>
                <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>My Garden</h3>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {trackedPlants.length === 0 ? 'No plants tracked yet' : `${trackedPlants.length} plant${trackedPlants.length > 1 ? 's' : ''} tracked`}
                </p>
              </div>
            </div>
            {plantsNeedingCare > 0 && (
              <div className="px-3 py-1.5 bg-orange-500/20 rounded-full">
                <span className="text-orange-500 text-xs font-bold">{plantsNeedingCare} needs care</span>
              </div>
            )}
          </div>

          {trackedPlants.length > 0 ? (
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
              {trackedPlants.slice(0, 4).map(plant => (
                <div key={plant.id} className={`flex-shrink-0 w-16 text-center`}>
                  <div className="w-14 h-14 mx-auto rounded-2xl overflow-hidden bg-gray-200 mb-1.5 shadow-sm">
                    {plant.entries.length > 0 ? (
                      <img 
                        src={plant.entries[plant.entries.length - 1].photoUrl} 
                        alt={plant.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🌱</div>
                    )}
                  </div>
                  <p className={`text-xs truncate ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{plant.name}</p>
                </div>
              ))}
              {trackedPlants.length > 4 && (
                <div className="flex-shrink-0 w-16 text-center">
                  <div className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-1.5 ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                    <span className={`text-sm font-bold ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>+{trackedPlants.length - 4}</span>
                  </div>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>more</p>
                </div>
              )}
            </div>
          ) : (
            <div className={`text-center py-4 rounded-2xl ${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
              <span className="text-3xl mb-2 block">🌱</span>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Start tracking plants in the Garden tab</p>
            </div>
          )}
        </div>

        {/* Recent Scan */}
        {recentResult && (
          <div className="mb-6">
            <h2 className={`font-semibold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Last Identified</h2>
            <div className={`rounded-3xl overflow-hidden shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
              <div className={`px-5 py-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className={`font-semibold text-lg ${darkMode ? 'text-white' : 'text-gray-900'}`}>{recentResult.plantName}</h3>
                    <p className={`text-sm italic ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{recentResult.scientificName}</p>
                  </div>
                  <div className={`px-3 py-1.5 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <span className={`text-sm font-semibold ${darkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>{Math.round(recentResult.identificationCertainty * 100)}%</span>
                  </div>
                </div>
              </div>
              <div className="p-5">
                <p className={`text-sm line-clamp-2 mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{recentResult.description}</p>
                <div className="flex flex-wrap gap-2">
                  <span className={`px-3 py-1.5 rounded-xl text-xs font-medium ${darkMode ? 'bg-blue-900/50 text-blue-300' : 'bg-blue-50 text-blue-700'}`}>
                    <i className="fas fa-tint mr-1.5"></i>{recentResult.careInstructions.water.split(' ').slice(0, 2).join(' ')}
                  </span>
                  <span className={`px-3 py-1.5 rounded-xl text-xs font-medium ${darkMode ? 'bg-yellow-900/50 text-yellow-300' : 'bg-yellow-50 text-yellow-700'}`}>
                    <i className="fas fa-sun mr-1.5"></i>{recentResult.careInstructions.light.split(' ').slice(0, 2).join(' ')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tips Section */}
        <div className="mb-6">
          <h2 className={`font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Quick Tips</h2>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
            {[
              { emoji: '💧', title: 'Water in AM', desc: 'Plants absorb better', bg: darkMode ? 'from-blue-900/50 to-blue-800/50' : 'from-blue-50 to-blue-100' },
              { emoji: '☀️', title: 'Rotate Weekly', desc: 'Even light exposure', bg: darkMode ? 'from-yellow-900/50 to-yellow-800/50' : 'from-yellow-50 to-amber-100' },
              { emoji: '🌡️', title: 'Avoid Drafts', desc: 'Consistent temp', bg: darkMode ? 'from-orange-900/50 to-red-800/50' : 'from-orange-50 to-red-100' },
              { emoji: '🪴', title: 'Check Roots', desc: 'Repot if crowded', bg: darkMode ? 'from-emerald-900/50 to-green-800/50' : 'from-emerald-50 to-green-100' },
            ].map((tip, i) => (
              <div 
                key={i} 
                className={`flex-shrink-0 w-32 p-4 rounded-2xl bg-gradient-to-br ${tip.bg} card-fluid cursor-pointer`}
              >
                <span className="text-2xl mb-2 block">{tip.emoji}</span>
                <h4 className={`font-semibold text-sm mb-0.5 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{tip.title}</h4>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{tip.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Featured Card */}
        <div className={`rounded-3xl p-5 shadow-sm border relative overflow-hidden ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="absolute left-5 bottom-5 text-6xl opacity-5">🤖</div>
          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4">
            <div className="flex-1 text-left">
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-3 ${darkMode ? 'bg-purple-900/50 text-purple-300' : 'bg-purple-100 text-purple-700'}`}>AI Powered</span>
              <h3 className={`font-semibold text-lg mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Need plant advice?</h3>
              <p className={`text-sm mb-4 sm:mb-0 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Flora can help with watering schedules, pest problems, and more!</p>
            </div>
            <button 
              onClick={onChatClick}
              className={`px-5 py-2.5 rounded-xl font-medium text-sm btn-fluid whitespace-nowrap ${darkMode ? 'bg-purple-600 text-white hover:bg-purple-500' : 'bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200'}`}
            >
              Start Chatting →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
