
import React, { useState, useRef } from 'react';
import { identifyPlant } from '../services/geminiService';
import { PlantResult } from '../types';

interface PlantAnalyzerProps {
  onResult: (result: PlantResult) => void;
}

export const PlantAnalyzer: React.FC<PlantAnalyzerProps> = ({ onResult }) => {
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);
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
        const result = await identifyPlant(base64);
        onResult(result);
      } catch (error) {
        console.error("Identification failed", error);
        alert("Failed to identify plant. Please try another photo.");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadClick = () => {
    if (!preview && !loading) {
      setShowPicker(true);
    }
  };

  const handleCameraSelect = () => {
    setShowPicker(false);
    cameraInputRef.current?.click();
  };

  const handleGallerySelect = () => {
    setShowPicker(false);
    galleryInputRef.current?.click();
  };

  return (
    <div id="analyze" className="bg-white rounded-2xl shadow-sm p-5 md:p-8 max-w-3xl mx-auto border border-gray-100">
      <div className="text-center mb-6 md:mb-8">
        <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 tracking-tight mb-2">Identify a Plant</h2>
        <p className="text-gray-500 text-sm md:text-base">Snap a clear photo of the leaves or flower for the best results.</p>
      </div>

      <div 
        onClick={handleUploadClick}
        className={`relative aspect-[4/3] md:aspect-video rounded-xl md:rounded-2xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition-all overflow-hidden active:scale-[0.99] ${loading ? 'pointer-events-none' : ''}`}
      >
        {preview ? (
          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
        ) : (
          <div className="text-center p-4 md:p-6">
            <div className="w-14 h-14 md:w-16 md:h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mx-auto mb-3 md:mb-4">
              <i className="fas fa-camera text-xl md:text-2xl"></i>
            </div>
            <p className="text-gray-600 font-medium text-sm md:text-base">Tap to upload or take a photo</p>
            <p className="text-xs md:text-sm text-gray-400 mt-1">Supports JPG, PNG</p>
          </div>
        )}

        {loading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-10 w-10 md:h-12 md:w-12 border-4 border-emerald-500 border-t-transparent mb-3 md:mb-4"></div>
            <p className="text-emerald-700 font-semibold animate-pulse text-sm md:text-base">Analyzing...</p>
          </div>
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
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center" onClick={() => setShowPicker(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
          <div 
            className="relative bg-white w-full md:w-96 rounded-t-3xl md:rounded-3xl p-6 pb-8 safe-area-bottom animate-in slide-in-from-bottom duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-6 md:hidden"></div>
            <h3 className="text-lg font-bold text-gray-900 text-center mb-6">Choose Image Source</h3>
            <div className="space-y-3">
              <button
                onClick={handleCameraSelect}
                className="w-full flex items-center gap-4 p-4 bg-emerald-50 hover:bg-emerald-100 rounded-2xl transition-colors active:scale-[0.98]"
              >
                <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center text-white">
                  <i className="fas fa-camera text-lg"></i>
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Take Photo</p>
                  <p className="text-sm text-gray-500">Use your camera</p>
                </div>
              </button>
              <button
                onClick={handleGallerySelect}
                className="w-full flex items-center gap-4 p-4 bg-blue-50 hover:bg-blue-100 rounded-2xl transition-colors active:scale-[0.98]"
              >
                <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white">
                  <i className="fas fa-images text-lg"></i>
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Choose from Gallery</p>
                  <p className="text-sm text-gray-500">Select an existing photo</p>
                </div>
              </button>
            </div>
            <button
              onClick={() => setShowPicker(false)}
              className="w-full mt-4 p-3 text-gray-500 font-medium hover:text-gray-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {preview && !loading && (
        <div className="mt-4 md:mt-6 flex justify-center">
          <button 
            onClick={() => {
              setPreview(null);
              if (cameraInputRef.current) cameraInputRef.current.value = '';
              if (galleryInputRef.current) galleryInputRef.current.value = '';
            }}
            className="text-gray-500 hover:text-red-500 font-medium transition-colors py-2 px-4 text-sm md:text-base"
          >
            <i className="fas fa-trash-alt mr-2"></i> Reset
          </button>
        </div>
      )}
    </div>
  );
};
