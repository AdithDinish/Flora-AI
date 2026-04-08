import React, { useState, useRef } from 'react';
import { identifyPlant } from '../services/geminiService';
import { PlantResult } from '../types';
import { useDarkMode } from '../contexts/DarkModeContext';

interface ScanScreenProps {
  onResult: (result: PlantResult) => void;
  result: PlantResult | null;
  onBack: () => void;
}

export const ScanScreen: React.FC<ScanScreenProps> = ({ onResult, result, onBack }) => {
  const { darkMode } = useDarkMode();
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setPreview(base64);
      setLoading(true);
      try {
        const res = await identifyPlant(base64);
        onResult(res);
        setShowResult(true);
      } catch (error) {
        console.error("Identification failed", error);
        alert("Failed to identify plant. Please try another photo.");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    setPreview(null);
    setShowResult(false);
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  // Result View
  if (showResult && result) {
    return (
      <div className={`min-h-screen pb-24 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        {/* Header */}
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 pt-12 pb-6 px-5">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowResult(false)} 
              className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center btn-icon-fluid"
            >
              <i className="fas fa-arrow-left text-white"></i>
            </button>
            <h1 className="text-white font-bold text-lg flex-1">Plant Identified!</h1>
            <button className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center btn-icon-fluid">
              <i className="fas fa-share-alt text-white"></i>
            </button>
          </div>
        </div>

        <div className="px-5 -mt-0">
          {/* Plant Card */}
          <div className={`rounded-2xl overflow-hidden shadow-lg mb-4 ${darkMode ? 'bg-gray-800 shadow-gray-900/50' : 'bg-white shadow-gray-200/50'}`}>
            {preview && (
              <div className="h-48 relative">
                <img src={preview} alt="Plant" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="flex items-end justify-between">
                    <div>
                      <h2 className="text-white font-bold text-2xl">{result.plantName}</h2>
                      <p className="text-white/80 italic">{result.scientificName}</p>
                    </div>
                    <div className="bg-emerald-500 px-3 py-1 rounded-full">
                      <span className="text-white text-sm font-bold">{Math.round(result.identificationCertainty * 100)}%</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div className="p-4">
              <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{result.description}</p>
            </div>
          </div>

          {/* Care Instructions */}
          <h3 className={`font-bold mb-3 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            <i className="fas fa-hand-holding-heart text-emerald-600"></i>
            Care Guide
          </h3>
          
          <div className="space-y-3 mb-4">
            <div className={`rounded-xl p-4 flex items-start gap-3 shadow-sm ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${darkMode ? 'bg-blue-900' : 'bg-blue-100'}`}>
                <i className="fas fa-tint text-blue-600"></i>
              </div>
              <div>
                <h4 className={`font-semibold text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>Watering</h4>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{result.careInstructions.water}</p>
              </div>
            </div>

            <div className={`rounded-xl p-4 flex items-start gap-3 shadow-sm ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${darkMode ? 'bg-yellow-900' : 'bg-yellow-100'}`}>
                <i className="fas fa-sun text-yellow-600"></i>
              </div>
              <div>
                <h4 className={`font-semibold text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>Light</h4>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{result.careInstructions.light}</p>
              </div>
            </div>

            <div className={`rounded-xl p-4 flex items-start gap-3 shadow-sm ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${darkMode ? 'bg-orange-900' : 'bg-orange-100'}`}>
                <i className="fas fa-thermometer-half text-orange-600"></i>
              </div>
              <div>
                <h4 className={`font-semibold text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>Temperature</h4>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{result.careInstructions.temperature}</p>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className={`rounded-xl p-4 mb-4 ${darkMode ? 'bg-emerald-900/50' : 'bg-emerald-50'}`}>
            <h4 className={`font-semibold mb-2 flex items-center gap-2 text-sm ${darkMode ? 'text-emerald-300' : 'text-emerald-800'}`}>
              <i className="fas fa-lightbulb text-emerald-600"></i>
              Pro Tips
            </h4>
            <ul className="space-y-1">
              {result.careInstructions.tips.slice(0, 3).map((tip, idx) => (
                <li key={idx} className={`text-xs flex items-start gap-2 ${darkMode ? 'text-emerald-300' : 'text-emerald-700'}`}>
                  <span className="text-emerald-500">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          {/* Common Problems */}
          <h4 className={`font-semibold mb-2 text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>Watch Out For</h4>
          <div className="flex flex-wrap gap-2 mb-6">
            {result.commonProblems.map((problem, idx) => (
              <span key={idx} className={`px-3 py-1.5 rounded-full text-xs font-medium ${darkMode ? 'bg-red-900/50 text-red-300' : 'bg-red-50 text-red-700'}`}>
                {problem}
              </span>
            ))}
          </div>

          {/* Scan Again Button */}
          <button 
            onClick={handleReset}
            className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-center shadow-lg shadow-emerald-200 btn-primary-fluid btn-fluid"
          >
            <i className="fas fa-camera mr-2"></i>
            Scan Another Plant
          </button>
        </div>
      </div>
    );
  }

  // Scan View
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
          <h1 className="text-white font-bold text-lg">Identify Plant</h1>
        </div>
      </div>

      <div className="px-5 pt-5">
        {/* Upload Area */}
        <div 
          onClick={() => !preview && !loading && setShowPicker(true)}
          className={`rounded-2xl shadow-lg overflow-hidden ${!preview ? 'card-fluid cursor-pointer' : ''} ${darkMode ? 'bg-gray-800 shadow-gray-900/50' : 'bg-white shadow-gray-200/50'}`}
        >
          {preview ? (
            <div className="relative">
              <img src={preview} alt="Preview" className="w-full aspect-square object-cover" />
              {loading && (
                <div className={`absolute inset-0 backdrop-blur-sm flex flex-col items-center justify-center ${darkMode ? 'bg-gray-900/90' : 'bg-white/90'}`}>
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${darkMode ? 'bg-emerald-900' : 'bg-emerald-100'}`}>
                    <div className="animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent"></div>
                  </div>
                  <p className={`font-semibold ${darkMode ? 'text-emerald-400' : 'text-emerald-700'}`}>Analyzing plant...</p>
                  <p className={`text-sm mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>This may take a moment</p>
                </div>
              )}
            </div>
          ) : (
            <div className="aspect-square flex flex-col items-center justify-center p-8">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 ${darkMode ? 'bg-emerald-900' : 'bg-emerald-100'}`}>
                <i className="fas fa-camera text-emerald-600 text-3xl"></i>
              </div>
              <h3 className={`font-bold text-lg mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Take a Photo</h3>
              <p className={`text-sm text-center ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Capture a clear image of the plant's leaves or flowers</p>
            </div>
          )}
        </div>

        {/* Instructions */}
        {!preview && (
          <div className="mt-6">
            <h3 className={`font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Tips for best results</h3>
            <div className="space-y-3">
              <div className={`flex items-center gap-3 rounded-xl p-3 shadow-sm ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${darkMode ? 'bg-emerald-900' : 'bg-emerald-100'}`}>
                  <i className="fas fa-sun text-emerald-600 text-sm"></i>
                </div>
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Use good lighting</p>
              </div>
              <div className={`flex items-center gap-3 rounded-xl p-3 shadow-sm ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${darkMode ? 'bg-emerald-900' : 'bg-emerald-100'}`}>
                  <i className="fas fa-expand text-emerald-600 text-sm"></i>
                </div>
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Fill the frame with the plant</p>
              </div>
              <div className={`flex items-center gap-3 rounded-xl p-3 shadow-sm ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${darkMode ? 'bg-emerald-900' : 'bg-emerald-100'}`}>
                  <i className="fas fa-leaf text-emerald-600 text-sm"></i>
                </div>
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Focus on leaves or flowers</p>
              </div>
            </div>
          </div>
        )}

        {/* Reset button when preview exists */}
        {preview && !loading && (
          <button 
            onClick={handleReset}
            className={`w-full mt-4 py-3 rounded-xl font-medium btn-fluid ${darkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-600'}`}
          >
            <i className="fas fa-redo mr-2"></i>
            Try Different Photo
          </button>
        )}
      </div>

      {/* Hidden file inputs */}
      <input 
        type="file" 
        ref={cameraInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        accept="image/*"
        capture="environment"
      />
      <input 
        type="file" 
        ref={galleryInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        accept="image/*"
      />

      {/* Source Picker Modal */}
      {showPicker && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={() => setShowPicker(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
          <div 
            className={`relative w-full rounded-t-3xl p-6 pb-8 safe-area-bottom animate-in slide-in-from-bottom duration-300 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`w-12 h-1 rounded-full mx-auto mb-6 ${darkMode ? 'bg-gray-600' : 'bg-gray-300'}`}></div>
            <h3 className={`text-lg font-bold text-center mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Choose Image Source</h3>
            <div className="space-y-3">
              <button
                onClick={() => { setShowPicker(false); cameraInputRef.current?.click(); }}
                className={`w-full flex items-center gap-4 p-4 rounded-2xl btn-fluid ${darkMode ? 'bg-emerald-900/50 hover:bg-emerald-900/70' : 'bg-emerald-50 hover:bg-emerald-100'}`}
              >
                <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center text-white">
                  <i className="fas fa-camera text-lg"></i>
                </div>
                <div className="text-left">
                  <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Take Photo</p>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Use your camera</p>
                </div>
              </button>
              <button
                onClick={() => { setShowPicker(false); galleryInputRef.current?.click(); }}
                className={`w-full flex items-center gap-4 p-4 rounded-2xl btn-fluid ${darkMode ? 'bg-blue-900/50 hover:bg-blue-900/70' : 'bg-blue-50 hover:bg-blue-100'}`}
              >
                <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white">
                  <i className="fas fa-images text-lg"></i>
                </div>
                <div className="text-left">
                  <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Choose from Gallery</p>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Select an existing photo</p>
                </div>
              </button>
            </div>
            <button
              onClick={() => setShowPicker(false)}
              className={`w-full mt-4 p-3 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
