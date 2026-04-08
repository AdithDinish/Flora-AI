import React, { useState, useRef } from 'react';
import { useDarkMode } from '../contexts/DarkModeContext';
import { PlantHealthDiagnosis } from '../types';
import { diagnosePlantHealth } from '../services/geminiService';

interface PlantHealthAnalyzerProps {
  onBack: () => void;
}

const PlantHealthAnalyzer: React.FC<PlantHealthAnalyzerProps> = ({ onBack }) => {
  const { isDark } = useDarkMode();
  const [isCapturing, setIsCapturing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [symptoms, setSymptoms] = useState('');
  const [diagnosis, setDiagnosis] = useState<PlantHealthDiagnosis | null>(null);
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

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(videoRef.current, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    setCapturedImage(dataUrl);
    stopCamera();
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
      reader.onloadend = () => {
        setCapturedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzePlant = async () => {
    if (!capturedImage) return;
    setIsAnalyzing(true);

    try {
      const result = await diagnosePlantHealth(capturedImage, symptoms || undefined);
      setDiagnosis(result);
    } catch (err) {
      console.error('Diagnosis error:', err);
      alert('Failed to diagnose. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetDiagnosis = () => {
    setCapturedImage(null);
    setSymptoms('');
    setDiagnosis(null);
  };

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-emerald-500';
      case 'mild-issues': return 'text-yellow-500';
      case 'needs-care': return 'text-orange-500';
      case 'critical': return 'text-red-500';
      default: return 'text-gray-400';
    }
  };

  const getHealthBg = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-emerald-500/20';
      case 'mild-issues': return 'bg-yellow-500/20';
      case 'needs-care': return 'bg-orange-500/20';
      case 'critical': return 'bg-red-500/20';
      default: return isDark ? 'bg-gray-700' : 'bg-gray-200';
    }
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
          <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-4">
            <button
              onClick={stopCamera}
              className="w-12 h-12 bg-gray-800 text-white rounded-full flex items-center justify-center"
            >
              ✕
            </button>
            <button
              onClick={capturePhoto}
              className="w-16 h-16 bg-white rounded-full border-4 border-orange-500"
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
              Plant Doctor
            </h1>
            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Diagnose your plant's health issues
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 pb-32">
        {/* Upload Section */}
        {!capturedImage && !diagnosis && (
          <div className="text-center py-8">
            <div className="text-6xl mb-4">🌿</div>
            <h2 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Is your plant struggling?
            </h2>
            <p className={`text-sm mb-6 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Take a photo to get instant diagnosis and treatment recommendations
            </p>
            
            <button
              onClick={() => setShowPicker(true)}
              className="btn-fluid w-full py-4 bg-orange-500 text-white rounded-2xl font-medium shadow-lg flex items-center justify-center gap-3"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Take Photo
            </button>

            <div className={`mt-8 p-4 rounded-2xl ${isDark ? 'bg-gray-800' : 'bg-white'} text-left`}>
              <h3 className={`font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Common Issues We Can Diagnose:
              </h3>
              <ul className="space-y-2">
                {[
                  '🥀 Yellowing or browning leaves',
                  '💧 Overwatering or underwatering',
                  '☀️ Light-related problems',
                  '🐛 Pest infestations',
                  '🍂 Nutrient deficiencies',
                  '🦠 Fungal or bacterial diseases'
                ].map((item, i) => (
                  <li key={i} className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Photo Captured - Ready to Analyze */}
        {capturedImage && !diagnosis && (
          <div>
            <div className={`p-4 rounded-2xl shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
              <img src={capturedImage} alt="Plant" className="w-full rounded-xl mb-4" />
              
              <div className="mb-4">
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Describe any symptoms (optional):
                </label>
                <textarea
                  value={symptoms}
                  onChange={e => setSymptoms(e.target.value)}
                  placeholder="E.g., leaves turning yellow, wilting, brown spots..."
                  className={`w-full p-3 rounded-xl border resize-none ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500'
                      : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                  }`}
                  rows={3}
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={resetDiagnosis}
                  className={`flex-1 py-3 rounded-xl font-medium ${
                    isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  Retake
                </button>
                <button
                  onClick={analyzePlant}
                  disabled={isAnalyzing}
                  className="flex-1 py-3 bg-orange-500 text-white rounded-xl font-medium flex items-center justify-center gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Diagnosing...
                    </>
                  ) : (
                    'Diagnose Plant'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Diagnosis Results */}
        {diagnosis && (
          <div className="space-y-4">
            {/* Overall Health */}
            <div className={`p-4 rounded-2xl shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
              {capturedImage && (
                <img src={capturedImage} alt="Plant" className="w-full h-48 object-cover rounded-xl mb-4" />
              )}
              
              <div className="flex items-center justify-between mb-2">
                <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Overall Assessment
                </h3>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getHealthBg(diagnosis.overallHealth)} ${getHealthColor(diagnosis.overallHealth)}`}>
                  {diagnosis.overallHealth.replace('-', ' ')}
                </span>
              </div>
            </div>

            {/* Urgent Actions */}
            {diagnosis.urgentActions.length > 0 && (
              <div className={`p-4 rounded-2xl bg-red-500/10 border border-red-500/30`}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">🚨</span>
                  <h3 className={`font-semibold ${isDark ? 'text-red-400' : 'text-red-600'}`}>
                    Urgent Actions
                  </h3>
                </div>
                <ul className="space-y-2">
                  {diagnosis.urgentActions.map((action, i) => (
                    <li key={i} className={`text-sm flex items-start gap-2 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
                      <span className="font-bold">{i + 1}.</span>
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Issues Found */}
            {diagnosis.issues.length > 0 && (
              <div className={`p-4 rounded-2xl shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                <h3 className={`font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Issues Identified
                </h3>
                <div className="space-y-3">
                  {diagnosis.issues.map((issue, i) => (
                    <div key={i} className={`p-3 rounded-xl ${
                      issue.severity === 'severe'
                        ? 'bg-red-500/10 border border-red-500/30'
                        : issue.severity === 'moderate'
                          ? 'bg-yellow-500/10 border border-yellow-500/30'
                          : 'bg-orange-500/10 border border-orange-500/30'
                    }`}>
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                          issue.severity === 'severe'
                            ? 'bg-red-500 text-white'
                            : issue.severity === 'moderate'
                              ? 'bg-yellow-500 text-white'
                              : 'bg-orange-500 text-white'
                        }`}>
                          {issue.severity}
                        </span>
                        <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {issue.type.replace(/-/g, ' ')}
                        </span>
                      </div>
                      <p className={`text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                        {issue.description}
                      </p>
                      <div className={`flex items-start gap-2 p-2 rounded-lg ${isDark ? 'bg-emerald-900/30' : 'bg-emerald-50'}`}>
                        <span>💡</span>
                        <p className={`text-sm ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                          {issue.solution}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Care Routine */}
            {diagnosis.careRoutine.length > 0 && (
              <div className={`p-4 rounded-2xl shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">📋</span>
                  <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    Care Routine
                  </h3>
                </div>
                <ul className="space-y-2">
                  {diagnosis.careRoutine.map((step, i) => (
                    <li key={i} className={`text-sm flex items-start gap-3 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${isDark ? 'bg-gray-700 text-white' : 'bg-gray-200 text-gray-700'}`}>
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Recovery Timeline */}
            <div className={`p-4 rounded-2xl shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">⏱️</span>
                <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Recovery Timeline
                </h3>
              </div>
              <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                {diagnosis.recoveryTimeline}
              </p>
            </div>

            {/* Prevention Tips */}
            {diagnosis.preventionTips.length > 0 && (
              <div className={`p-4 rounded-2xl shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">🛡️</span>
                  <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    Prevention Tips
                  </h3>
                </div>
                <ul className="space-y-2">
                  {diagnosis.preventionTips.map((tip, i) => (
                    <li key={i} className={`text-sm flex items-start gap-2 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      <span>✓</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Diagnose Another Button */}
            <button
              onClick={resetDiagnosis}
              className="btn-fluid w-full py-4 bg-orange-500 text-white rounded-2xl font-medium shadow-lg"
            >
              Diagnose Another Plant
            </button>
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
                className={`w-full flex items-center gap-4 p-4 rounded-2xl btn-fluid ${isDark ? 'bg-orange-900/50 hover:bg-orange-900/70' : 'bg-orange-50 hover:bg-orange-100'}`}
              >
                <div className="w-12 h-12 bg-orange-600 rounded-xl flex items-center justify-center text-white">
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

export default PlantHealthAnalyzer;
