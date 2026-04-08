import React, { useState, useEffect } from 'react';
import { useDarkMode } from '../contexts/DarkModeContext';
import { TrackedPlant, GrowthEntry } from '../types';

interface GardenScreenProps {
  onSelectPlant: (plant: TrackedPlant) => void;
  onAddPlant: () => void;
  onDiagnose: () => void;
}

// LocalStorage key for tracked plants
const PLANTS_STORAGE_KEY = 'floraGuide_trackedPlants';

export const getStoredPlants = (): TrackedPlant[] => {
  try {
    const stored = localStorage.getItem(PLANTS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const savePlants = (plants: TrackedPlant[]) => {
  localStorage.setItem(PLANTS_STORAGE_KEY, JSON.stringify(plants));
};

export const addPlant = (plant: TrackedPlant) => {
  const plants = getStoredPlants();
  plants.push(plant);
  savePlants(plants);
};

export const updatePlant = (updatedPlant: TrackedPlant) => {
  const plants = getStoredPlants();
  const index = plants.findIndex(p => p.id === updatedPlant.id);
  if (index !== -1) {
    plants[index] = updatedPlant;
    savePlants(plants);
  }
};

export const deletePlant = (plantId: string) => {
  const plants = getStoredPlants().filter(p => p.id !== plantId);
  savePlants(plants);
};

const GardenScreen: React.FC<GardenScreenProps> = ({ onSelectPlant, onAddPlant, onDiagnose }) => {
  const { isDark } = useDarkMode();
  const [plants, setPlants] = useState<TrackedPlant[]>([]);
  const [filter, setFilter] = useState<'all' | 'thriving' | 'needs-attention'>('all');

  useEffect(() => {
    setPlants(getStoredPlants());
  }, []);

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'thriving': return 'text-emerald-500';
      case 'healthy': return 'text-emerald-400';
      case 'needs-attention': return 'text-yellow-500';
      case 'struggling': return 'text-orange-500';
      case 'critical': return 'text-red-500';
      default: return 'text-gray-400';
    }
  };

  const getHealthBg = (status: string) => {
    switch (status) {
      case 'thriving': return 'bg-emerald-500/20';
      case 'healthy': return 'bg-emerald-400/20';
      case 'needs-attention': return 'bg-yellow-500/20';
      case 'struggling': return 'bg-orange-500/20';
      case 'critical': return 'bg-red-500/20';
      default: return isDark ? 'bg-gray-700' : 'bg-gray-200';
    }
  };

  const filteredPlants = plants.filter(plant => {
    if (filter === 'all') return true;
    if (filter === 'thriving') return ['thriving', 'healthy'].includes(plant.currentHealth);
    if (filter === 'needs-attention') return ['needs-attention', 'struggling', 'critical'].includes(plant.currentHealth);
    return true;
  });

  const getLastUpdate = (plant: TrackedPlant): string => {
    if (plant.entries.length === 0) return 'No entries yet';
    const lastEntry = plant.entries[plant.entries.length - 1];
    const date = new Date(lastEntry.date);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={`flex flex-col h-full ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className={`px-4 pt-6 pb-4 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="flex items-center justify-between mb-4 mt-2">
          <div>
            <h1 className={`text-2xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              My Garden
            </h1>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {plants.length} plants tracked
            </p>
          </div>
          <button
            onClick={onDiagnose}
            className={`card-fluid flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium shadow-sm border ${isDark ? 'bg-gray-800 text-gray-200 border-gray-700' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            Diagnose
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 border-b pb-4 mb-2 -mx-4 px-4 overflow-x-auto hide-scrollbar ${isDark ? 'border-gray-800' : 'border-gray-200'}">
          {(['all', 'thriving', 'needs-attention'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`btn-fluid px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                filter === f
                  ? isDark ? 'bg-white text-gray-900' : 'bg-gray-900 text-white'
                  : isDark
                    ? 'bg-gray-800 text-gray-400 hover:text-gray-200'
                    : 'bg-transparent text-gray-500 hover:text-gray-700 border border-transparent hover:border-gray-200'
              }`}
            >
              {f === 'all' ? 'All Plants' : f === 'thriving' ? 'Thriving' : 'Needs Care'}
            </button>
          ))}
        </div>
      </div>

      {/* Plants List */}
      <div className="flex-1 overflow-auto p-4 pb-32">
        {filteredPlants.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="text-6xl mb-4">🌱</div>
            <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {plants.length === 0 ? 'No plants yet' : 'No plants match this filter'}
            </h3>
            <p className={`text-sm mb-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {plants.length === 0 
                ? 'Start tracking your first plant to monitor its growth!'
                : 'Try a different filter to see your plants'}
            </p>
            {plants.length === 0 && (
              <button
                onClick={onAddPlant}
                className="btn-fluid px-6 py-3 bg-emerald-500 text-white rounded-xl font-medium shadow-lg"
              >
                Add Your First Plant
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredPlants.map(plant => (
              <button
                key={plant.id}
                onClick={() => onSelectPlant(plant)}
                className={`card-fluid w-full p-4 rounded-2xl text-left transition-all shadow-sm border ${
                  isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'
                }`}
              >
                <div className="flex gap-4">
                  {/* Plant Image */}
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-200 flex-shrink-0">
                    {plant.entries.length > 0 ? (
                      <img
                        src={plant.entries[plant.entries.length - 1].photoUrl}
                        alt={plant.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">
                        🌱
                      </div>
                    )}
                  </div>

                  {/* Plant Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className={`font-semibold truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {plant.name}
                      </h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${getHealthBg(plant.currentHealth)} ${getHealthColor(plant.currentHealth)}`}>
                        {plant.currentHealth.replace('-', ' ')}
                      </span>
                    </div>
                    
                    <p className={`text-xs mb-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                      {plant.scientificName}
                    </p>

                    <div className="flex items-center gap-4 text-xs">
                      <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>
                        📸 {plant.entries.length} entries
                      </span>
                      <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>
                        🕐 {getLastUpdate(plant)}
                      </span>
                    </div>

                    {/* Health Score Bar */}
                    {plant.entries.length > 0 && (
                      <div className="mt-2">
                        <div className={`h-1.5 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                          <div
                            className={`h-full rounded-full transition-all ${
                              plant.entries[plant.entries.length - 1].analysis.healthScore >= 70
                                ? 'bg-emerald-500'
                                : plant.entries[plant.entries.length - 1].analysis.healthScore >= 40
                                  ? 'bg-yellow-500'
                                  : 'bg-red-500'
                            }`}
                            style={{ width: `${plant.entries[plant.entries.length - 1].analysis.healthScore}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Arrow */}
                  <div className={`flex items-center ${isDark ? 'text-gray-600' : 'text-gray-300'}`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Add Plant FAB */}
      <button
        onClick={onAddPlant}
        className="fab-fluid fixed bottom-24 right-4 w-14 h-14 bg-emerald-500 text-white rounded-full shadow-lg flex items-center justify-center text-2xl z-10"
      >
        +
      </button>
    </div>
  );
};

export default GardenScreen;
