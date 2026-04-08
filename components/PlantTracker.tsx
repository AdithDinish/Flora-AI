import React, { useState, useRef } from 'react';
import { useDarkMode } from '../contexts/DarkModeContext';
import { TrackedPlant, GrowthEntry, GrowthAnalysis } from '../types';
import { analyzeGrowthEntry, quickIdentifyPlant } from '../services/geminiService';
import { updatePlant, deletePlant } from './GardenScreen';
import { resizeImage } from '../services/imageUtils';

interface PlantTrackerProps {
  plant: TrackedPlant;
  onBack: () => void;
  onUpdate: () => void;
}

const PlantTracker: React.FC<PlantTrackerProps> = ({ plant, onBack, onUpdate }) => {
  const { isDark } = useDarkMode();
  const [currentPlant, setCurrentPlant] = useState<TrackedPlant>(plant);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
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
    } catch (e) {
      console.error(e);
      setCapturedImage(dataUrl);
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
        } catch (e) {
          console.error(e);
          setCapturedImage(dataUrl);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeAndSave = async () => {
    if (!capturedImage) return;
    setIsAnalyzing(true);

    try {
      const previousEntry = currentPlant.entries.length > 0
        ? currentPlant.entries[currentPlant.entries.length - 1]
        : undefined;

      const analysis = await analyzeGrowthEntry(
        capturedImage,
        currentPlant.name,
        currentPlant.growthStage,
        previousEntry
      );

      const newEntry: GrowthEntry = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        photoUrl: capturedImage,
        notes: notes || 'Growth update',
        analysis
      };

      const updatedPlant: TrackedPlant = {
        ...currentPlant,
        entries: [...currentPlant.entries, newEntry],
        currentHealth: analysis.healthStatus,
        growthStage: determineGrowthStage(currentPlant.growthStage, analysis),
        lastUpdated: new Date().toISOString()
      };

      updatePlant(updatedPlant);
      setCurrentPlant(updatedPlant);
      setCapturedImage(null);
      setNotes('');
      onUpdate();
    } catch (err) {
      console.error('Analysis error:', err);
      alert('Failed to analyze. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const determineGrowthStage = (current: string, analysis: GrowthAnalysis): TrackedPlant['growthStage'] => {
    const stages: TrackedPlant['growthStage'][] = ['seed', 'seedling', 'vegetative', 'flowering', 'fruiting', 'mature', 'dormant'];
    const currentIndex = stages.indexOf(current as any);
    
    // Check if analysis mentions growth progression
    const progressText = analysis.growthProgress.toLowerCase();
    if (progressText.includes('flowering') && currentIndex < 3) return 'flowering';
    if (progressText.includes('fruiting') && currentIndex < 4) return 'fruiting';
    if (progressText.includes('mature') && currentIndex < 5) return 'mature';
    
    return current as TrackedPlant['growthStage'];
  };

  const handleDelete = () => {
    deletePlant(currentPlant.id);
    onUpdate();
    onBack();
  };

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

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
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
              className="w-16 h-16 bg-white rounded-full border-4 border-emerald-500"
            />
          </div>
        </div>
      )}

      {/* Header */}
      <div className={`px-4 pt-6 pb-4 border-b ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-gray-50 border-gray-100'}`}>
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={onBack}
            className={`btn-fluid p-2 rounded-full ${isDark ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-700 shadow-sm border border-gray-200'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1 text-center">
            <h1 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {currentPlant.name}
            </h1>
            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {currentPlant.scientificName}
            </p>
          </div>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className={`p-2 rounded-full ${isDark ? 'bg-red-900/10 text-red-400 hover:bg-red-900/30' : 'bg-white text-red-500 shadow-sm border border-gray-200 hover:bg-red-50'}`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>

        {/* Stats Row */}
        <div className="flex items-center gap-4">
          <div className={`flex-1 p-3 rounded-xl ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Health</p>
            <p className={`font-semibold ${getHealthColor(currentPlant.currentHealth)}`}>
              {currentPlant.currentHealth.replace('-', ' ')}
            </p>
          </div>
          <div className={`flex-1 p-3 rounded-xl ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Stage</p>
            <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {currentPlant.growthStage}
            </p>
          </div>
          <div className={`flex-1 p-3 rounded-xl ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Entries</p>
            <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {currentPlant.entries.length}
            </p>
          </div>
        </div>
      </div>

      {/* New Entry Form */}
      {capturedImage && (
        <div className={`mx-4 mt-4 p-4 rounded-2xl shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <h3 className={`font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            New Growth Entry
          </h3>
          <img src={capturedImage} alt="Captured" className="w-full h-48 object-cover rounded-xl mb-3" />
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Add notes about this entry (optional)..."
            className={`w-full p-3 rounded-xl border resize-none ${
              isDark
                ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500'
                : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
            }`}
            rows={2}
          />
          <div className="flex gap-3 mt-3">
            <button
              onClick={() => setCapturedImage(null)}
              className={`flex-1 py-3 rounded-xl font-medium ${
                isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'
              }`}
            >
              Cancel
            </button>
            <button
              onClick={analyzeAndSave}
              disabled={isAnalyzing}
              className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-medium flex items-center justify-center gap-2"
            >
              {isAnalyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Analyze & Save'
              )}
            </button>
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="flex-1 overflow-auto p-4 pb-32">
        <div className="flex items-center justify-between mb-4">
          <h2 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Growth Timeline
          </h2>
          <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Started {formatDate(currentPlant.dateAdded)}
          </span>
        </div>

        {currentPlant.entries.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-3">📷</div>
            <p className={`font-medium mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              No entries yet
            </p>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Take your first photo to start tracking growth!
            </p>
          </div>
        ) : (
          <div className="relative">
            {/* Timeline Line */}
            <div className={`absolute left-6 top-0 bottom-0 w-0.5 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`} />

            {/* Entries */}
            {[...currentPlant.entries].reverse().map((entry, index) => (
              <div key={entry.id} className="relative pl-14 pb-6">
                {/* Timeline Dot */}
                <div className={`absolute left-4 w-4 h-4 rounded-full border-2 ${
                  entry.analysis.healthScore >= 70
                    ? 'bg-emerald-500 border-emerald-400'
                    : entry.analysis.healthScore >= 40
                      ? 'bg-yellow-500 border-yellow-400'
                      : 'bg-red-500 border-red-400'
                }`} />

                <div
                  className={`card-fluid p-4 rounded-2xl shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} cursor-pointer`}
                  onClick={() => setExpandedEntry(expandedEntry === entry.id ? null : entry.id)}
                >
                  {/* Entry Header */}
                  <div className="flex gap-3">
                    <img
                      src={entry.photoUrl}
                      alt={`Entry ${index + 1}`}
                      className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {formatDate(entry.date)}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded-full ${getHealthBg(entry.analysis.healthStatus)} ${getHealthColor(entry.analysis.healthStatus)}`}>
                          {entry.analysis.healthScore}/100
                        </span>
                      </div>
                      <p className={`text-xs truncate ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        {entry.notes}
                      </p>
                      <p className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                        {entry.analysis.growthProgress.slice(0, 60)}...
                      </p>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {expandedEntry === entry.id && (
                    <div className={`mt-4 pt-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                      {/* Full Image */}
                      <img
                        src={entry.photoUrl}
                        alt={`Entry ${index + 1}`}
                        className="w-full rounded-xl mb-4"
                      />

                      {/* Growth Progress */}
                      <div className="mb-4">
                        <h4 className={`text-sm font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          Growth Progress
                        </h4>
                        <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                          {entry.analysis.growthProgress}
                        </p>
                      </div>

                      {/* Changes */}
                      {entry.analysis.changes.length > 0 && (
                        <div className="mb-4">
                          <h4 className={`text-sm font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            Changes Observed
                          </h4>
                          <ul className="space-y-1">
                            {entry.analysis.changes.map((change, i) => (
                              <li key={i} className={`text-sm flex items-start gap-2 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                <span>•</span>
                                <span>{change}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Issues */}
                      {entry.analysis.issues.length > 0 && (
                        <div className="mb-4">
                          <h4 className={`text-sm font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            Issues Found
                          </h4>
                          {entry.analysis.issues.map((issue, i) => (
                            <div key={i} className={`p-3 rounded-xl mb-2 ${
                              issue.severity === 'severe'
                                ? 'bg-red-500/10'
                                : issue.severity === 'moderate'
                                  ? 'bg-yellow-500/10'
                                  : 'bg-orange-500/10'
                            }`}>
                              <div className="flex items-center gap-2 mb-1">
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
                                  {issue.type.replace('-', ' ')}
                                </span>
                              </div>
                              <p className={`text-xs mb-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                {issue.description}
                              </p>
                              <p className={`text-xs ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                                💡 {issue.solution}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Recommendations */}
                      {entry.analysis.recommendations.length > 0 && (
                        <div>
                          <h4 className={`text-sm font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            Recommendations
                          </h4>
                          <ul className="space-y-1">
                            {entry.analysis.recommendations.map((rec, i) => (
                              <li key={i} className={`text-sm flex items-start gap-2 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                <span>✓</span>
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Comparison */}
                      {entry.analysis.comparisonToPrevious && (
                        <div className={`mt-4 p-3 rounded-xl ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                          <h4 className={`text-xs font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            vs Previous Entry
                          </h4>
                          <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                            {entry.analysis.comparisonToPrevious}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Entry FAB */}
      {!capturedImage && (
        <button
          onClick={startCamera}
          className="fab-fluid fixed bottom-24 right-4 w-14 h-14 bg-emerald-500 text-white rounded-full shadow-lg flex items-center justify-center z-10"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className={`w-full max-w-sm p-6 rounded-2xl ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
            <h3 className={`text-lg font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Delete Plant?
            </h3>
            <p className={`text-sm mb-6 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              This will permanently delete "{currentPlant.name}" and all its growth entries. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className={`flex-1 py-3 rounded-xl font-medium ${
                  isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-3 bg-red-500 text-white rounded-xl font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlantTracker;
