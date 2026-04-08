import React, { useState, useRef } from 'react';
import { useDarkMode } from '../contexts/DarkModeContext';
import { TrackedPlant, GrowthEntry, GrowthAnalysis } from '../types';
import { analyzeGrowthEntry, quickIdentifyPlant } from '../services/geminiService';
import { addPlant } from './GardenScreen';
import { resizeImage } from '../services/imageUtils';

interface AddPlantScreenProps {
  onBack: () => void;
  onComplete: (plant: TrackedPlant) => void;
}

const AddPlantScreen: React.FC<AddPlantScreenProps> = ({ onBack, onComplete }) => {
  const { isDark } = useDarkMode();
  const [step, setStep] = useState<'capture' | 'identify' | 'confirm'>('capture');
  const [isCapturing, setIsCapturing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [plantInfo, setPlantInfo] = useState<{name: string, scientificName: string, growthStage: string} | null>(null);
  const [customName, setCustomName] = useState('');
  const [notes, setNotes] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    setIsCapturing(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera error:', err);
      fileInputRef.current?.click();
      setIsCapturing(false);
    }
  };

  const capturePhoto = async () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(videoRef.current, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    stopCamera();
    
    try {
      const resizedUrl = await resizeImage(dataUrl);
      setCapturedImage(resizedUrl);
      identifyPlant(resizedUrl);
    } catch (e) {
      console.error(e);
      setCapturedImage(dataUrl);
      identifyPlant(dataUrl);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCapturing(false);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const dataUrl = reader.result as string;
        try {
          const resizedUrl = await resizeImage(dataUrl);
          setCapturedImage(resizedUrl);
          identifyPlant(resizedUrl);
        } catch (e) {
          console.error(e);
          setCapturedImage(dataUrl);
          identifyPlant(dataUrl);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const identifyPlant = async (imageData: string) => {
    setStep('identify');
    setIsAnalyzing(true);

    try {
      const result = await quickIdentifyPlant(imageData);
      setPlantInfo(result);
      setCustomName(result.name);
      setStep('confirm');
    } catch (err) {
      console.error('Identification error:', err);
      alert('Failed to identify plant. Please try again.');
      setStep('capture');
      setCapturedImage(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const savePlant = async () => {
    if (!capturedImage || !plantInfo) return;
    setIsAnalyzing(true);

    try {
      // Get initial analysis
      const analysis = await analyzeGrowthEntry(
        capturedImage,
        customName || plantInfo.name,
        plantInfo.growthStage
      );

      const initialEntry: GrowthEntry = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        photoUrl: capturedImage,
        notes: notes || 'Initial photo',
        analysis
      };

      const newPlant: TrackedPlant = {
        id: Date.now().toString(),
        name: customName || plantInfo.name,
        scientificName: plantInfo.scientificName,
        dateAdded: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        growthStage: plantInfo.growthStage as TrackedPlant['growthStage'],
        currentHealth: analysis.healthStatus,
        entries: [initialEntry]
      };

      addPlant(newPlant);
      onComplete(newPlant);
    } catch (err) {
      console.error('Save error:', err);
      alert('Failed to save plant. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getStageEmoji = (stage: string) => {
    const emojis: Record<string, string> = {
      seed: '🌰',
      seedling: '🌱',
      vegetative: '🌿',
      flowering: '🌸',
      fruiting: '🍎',
      mature: '🌳',
      dormant: '🍂'
    };
    return emojis[stage] || '🌱';
  };

  return (
    <div className={`flex flex-col h-full ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Camera Modal */}
      {isCapturing && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="flex-1 object-cover"
          />
          <div className="absolute top-4 left-0 right-0 text-center">
            <p className="text-white text-sm bg-black/50 inline-block px-4 py-2 rounded-full">
              Center your plant in the frame
            </p>
          </div>
          <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-4">
            <button
              onClick={stopCamera}
              className="w-12 h-12 bg-gray-800 text-white rounded-full flex items-center justify-center"
            >
              ✕
            </button>
            <button
              onClick={capturePhoto}
              className="w-16 h-16 bg-white rounded-full border-4 border-emerald-500"
            />
          </div>
        </div>
      )}

      {/* Header */}
      <div className={`px-4 pt-6 pb-4 border-b ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-gray-50 border-gray-100'}`}>
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className={`btn-fluid p-2 rounded-full ${isDark ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-700 shadow-sm border border-gray-200'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Add Plant
            </h1>
            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {step === 'capture' && 'Take a photo of your plant'}
              {step === 'identify' && 'Identifying your plant...'}
              {step === 'confirm' && 'Confirm plant details'}
            </p>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="flex gap-2 mt-4">
          {['capture', 'identify', 'confirm'].map((s, i) => (
            <div
              key={s}
              className={`flex-1 h-1 rounded-full transition-colors ${
                step === s
                  ? 'bg-emerald-500'
                  : ['capture', 'identify', 'confirm'].indexOf(step) > i
                    ? 'bg-emerald-500'
                    : isDark
                      ? 'bg-gray-700'
                      : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 pb-32">
        {/* Capture Step */}
        {step === 'capture' && !capturedImage && (
          <div className="text-center py-12">
            <div className="text-7xl mb-6">📸</div>
            <h2 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Take a Photo
            </h2>
            <p className={`text-sm mb-8 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Capture your plant to start tracking its growth journey
            </p>
            
            <button
              onClick={() => setShowPicker(true)}
              className={`btn-fluid w-full py-4 rounded-2xl font-medium shadow-sm border flex items-center justify-center gap-3 ${isDark ? 'bg-gray-800 text-white border-gray-700' : 'bg-white text-gray-900 border-gray-200'}`}
            >
              <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Open Camera
            </button>

            <div className={`mt-8 p-4 rounded-2xl ${isDark ? 'bg-gray-800' : 'bg-white'} text-left`}>
              <h3 className={`font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Tips for best results:
              </h3>
              <ul className="space-y-2">
                {[
                  '☀️ Take photo in good lighting',
                  '🎯 Center the plant in frame',
                  '📏 Show the whole plant if possible',
                  '🔍 For issues, focus on affected areas'
                ].map((tip, i) => (
                  <li key={i} className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Identifying Step */}
        {step === 'identify' && (
          <div className="text-center py-12">
            {capturedImage && (
              <img src={capturedImage} alt="Plant" className="w-48 h-48 mx-auto rounded-2xl object-cover mb-6" />
            )}
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <h2 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Identifying your plant...
            </h2>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Our AI is analyzing the photo
            </p>
          </div>
        )}

        {/* Confirm Step */}
        {step === 'confirm' && plantInfo && (
          <div className="space-y-4">
            {/* Plant Preview */}
            <div className={`p-4 rounded-2xl shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
              <div className="flex gap-4">
                {capturedImage && (
                  <img src={capturedImage} alt="Plant" className="w-24 h-24 rounded-xl object-cover flex-shrink-0" />
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-2xl">{getStageEmoji(plantInfo.growthStage)}</span>
                    <div>
                      <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {plantInfo.name}
                      </h3>
                      <p className={`text-xs italic ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        {plantInfo.scientificName}
                      </p>
                    </div>
                  </div>
                  <span className={`inline-block mt-2 text-xs px-2 py-1 rounded-full ${isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-600'}`}>
                    {plantInfo.growthStage} stage
                  </span>
                </div>
              </div>
            </div>

            {/* Custom Name */}
            <div className={`p-4 rounded-2xl shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Give it a nickname (optional)
              </label>
              <input
                type="text"
                value={customName}
                onChange={e => setCustomName(e.target.value)}
                placeholder={plantInfo.name}
                className={`w-full p-3 rounded-xl border ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500'
                    : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                }`}
              />
            </div>

            {/* Notes */}
            <div className={`p-4 rounded-2xl shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Initial notes (optional)
              </label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Where did you get it? Any special care notes?"
                className={`w-full p-3 rounded-xl border resize-none ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500'
                    : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                }`}
                rows={3}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={() => {
                  setStep('capture');
                  setCapturedImage(null);
                  setPlantInfo(null);
                }}
                className={`flex-1 py-4 rounded-xl font-medium ${
                  isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'
                }`}
              >
                Retake
              </button>
              <button
                onClick={savePlant}
                disabled={isAnalyzing}
                className="flex-1 py-4 bg-emerald-500 text-white rounded-xl font-medium flex items-center justify-center gap-2"
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Start Tracking'
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileSelect}
        className="hidden"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Source Picker Modal */}
      {showPicker && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={() => setShowPicker(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
          <div 
            className={`relative w-full rounded-t-3xl p-6 pb-8 safe-area-bottom animate-in slide-in-from-bottom duration-300 ${isDark ? 'bg-gray-800' : 'bg-white'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`w-12 h-1 rounded-full mx-auto mb-6 ${isDark ? 'bg-gray-600' : 'bg-gray-300'}`}></div>
            <h3 className={`text-lg font-bold text-center mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>Choose Image Source</h3>
            <div className="space-y-3">
              <button
                onClick={() => { setShowPicker(false); startCamera(); }}
                className={`w-full flex items-center gap-4 p-4 rounded-2xl btn-fluid ${isDark ? 'bg-emerald-900/50 hover:bg-emerald-900/70' : 'bg-emerald-50 hover:bg-emerald-100'}`}
              >
                <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center text-white">
                  <i className="fas fa-camera text-lg"></i>
                </div>
                <div className="text-left">
                  <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Take Photo</p>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Use your camera</p>
                </div>
              </button>
              <button
                onClick={() => { setShowPicker(false); galleryInputRef.current?.click(); }}
                className={`w-full flex items-center gap-4 p-4 rounded-2xl btn-fluid ${isDark ? 'bg-blue-900/50 hover:bg-blue-900/70' : 'bg-blue-50 hover:bg-blue-100'}`}
              >
                <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white">
                  <i className="fas fa-images text-lg"></i>
                </div>
                <div className="text-left">
                  <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Choose from Gallery</p>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Select an existing photo</p>
                </div>
              </button>
            </div>
            <button
              onClick={() => setShowPicker(false)}
              className={`w-full mt-4 p-3 font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddPlantScreen;
