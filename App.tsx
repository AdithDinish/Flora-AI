
import React, { useState, useEffect } from 'react';
import { BottomNav } from './components/BottomNav';
import { HomeScreen } from './components/HomeScreen';
import { ScanScreen } from './components/ScanScreen';
import { ChatScreen } from './components/ChatScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { SplashScreen } from './components/SplashScreen';
import GardenScreen from './components/GardenScreen';
import PlantTracker from './components/PlantTracker';
import AddPlantScreen from './components/AddPlantScreen';
import PlantHealthAnalyzer from './components/PlantHealthAnalyzer';
import { PlantResult, TrackedPlant } from './types';
import { useDarkMode } from './contexts/DarkModeContext';

// Import old components for desktop
import { Layout } from './components/Layout';
import { PlantAnalyzer } from './components/PlantAnalyzer';
import { PlantCard } from './components/PlantCard';
import { Chatbot } from './components/Chatbot';

const App: React.FC = () => {
  const [result, setResult] = useState<PlantResult | null>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'scan' | 'chat' | 'garden' | 'settings'>('home');
  const [isMobile, setIsMobile] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const { darkMode } = useDarkMode();
  
  // Garden/Plant tracking states
  const [gardenView, setGardenView] = useState<'list' | 'tracker' | 'add' | 'diagnose'>('list');
  const [selectedPlant, setSelectedPlant] = useState<TrackedPlant | null>(null);
  const [refreshGarden, setRefreshGarden] = useState(0);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleNewResult = (newResult: PlantResult) => {
    setResult(newResult);
  };

  // Splash Screen
  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  // Mobile App View
  if (isMobile) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        {activeTab === 'home' && (
          <HomeScreen 
            onScanClick={() => setActiveTab('scan')} 
            onChatClick={() => setActiveTab('chat')}
            recentResult={result}
          />
        )}
        {activeTab === 'scan' && (
          <ScanScreen 
            onResult={handleNewResult} 
            result={result}
            onBack={() => setActiveTab('home')}
          />
        )}
        {activeTab === 'chat' && (
          <ChatScreen onBack={() => setActiveTab('home')} />
        )}
        {activeTab === 'settings' && (
          <SettingsScreen onBack={() => setActiveTab('home')} />
        )}
        {activeTab === 'garden' && (
          <>
            {gardenView === 'list' && (
              <GardenScreen
                key={refreshGarden}
                onSelectPlant={(plant) => {
                  setSelectedPlant(plant);
                  setGardenView('tracker');
                }}
                onAddPlant={() => setGardenView('add')}
                onDiagnose={() => setGardenView('diagnose')}
              />
            )}
            {gardenView === 'tracker' && selectedPlant && (
              <PlantTracker
                plant={selectedPlant}
                onBack={() => {
                  setGardenView('list');
                  setSelectedPlant(null);
                }}
                onUpdate={() => setRefreshGarden(prev => prev + 1)}
              />
            )}
            {gardenView === 'add' && (
              <AddPlantScreen
                onBack={() => setGardenView('list')}
                onComplete={(plant) => {
                  setSelectedPlant(plant);
                  setGardenView('tracker');
                  setRefreshGarden(prev => prev + 1);
                }}
              />
            )}
            {gardenView === 'diagnose' && (
              <PlantHealthAnalyzer
                onBack={() => setGardenView('list')}
              />
            )}
          </>
        )}
        <BottomNav activeTab={activeTab} onTabChange={(tab) => {
          setActiveTab(tab);
          if (tab === 'garden') {
            setGardenView('list');
            setSelectedPlant(null);
          }
        }} />
      </div>
    );
  }

  // Desktop View (original)
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative bg-white overflow-hidden py-10 md:py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 relative z-10 grid lg:grid-cols-2 gap-8 md:gap-12 items-center">
          <div className="text-left animate-in fade-in slide-in-from-left-10 duration-1000">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs md:text-sm font-medium mb-4 md:mb-6 border border-emerald-100">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              AI-POWERED GARDENING
            </div>
            <h1 className="text-3xl md:text-5xl lg:text-7xl font-semibold text-gray-900 mb-4 md:mb-6 leading-tight tracking-tight">
              Unlock the secrets of your <span className="text-emerald-600">garden.</span>
            </h1>
            <p className="text-base md:text-xl text-gray-500 mb-6 md:mb-8 max-w-lg leading-relaxed">
              Identify thousands of plants instantly. Get personalized care guides from our AI botanist.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
              <a href="#analyze" className="bg-emerald-600 text-white px-6 md:px-8 py-3 md:py-4 rounded-full font-medium text-base md:text-lg hover:bg-emerald-700 transition-all text-center">
                Start Identifying
              </a>
              <button className="bg-white text-emerald-600 border border-emerald-200 px-6 md:px-8 py-3 md:py-4 rounded-full font-medium text-base md:text-lg hover:bg-emerald-50 transition-all">
                Learn More
              </button>
            </div>
          </div>
          <div className="relative animate-in fade-in slide-in-from-right-10 duration-1000 hidden md:block">
             <div className="relative rounded-3xl overflow-hidden shadow-sm border border-gray-100">
                <img src="https://images.unsplash.com/photo-1466781783364-391eaf59cf50?auto=format&fit=crop&q=80&w=800&h=1000" alt="Lush Garden" className="w-full h-auto object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                <div className="absolute bottom-6 left-6 right-6 bg-white/95 p-4 rounded-2xl flex items-center gap-4 border border-gray-100">
                  <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
                    <i className="fas fa-check-circle"></i>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 leading-none">High Precision AI</p>
                    <p className="text-sm text-gray-500 mt-1">98% Accuracy for 10k+ species</p>
                  </div>
                </div>
             </div>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <PlantAnalyzer onResult={handleNewResult} />
        </div>
      </section>

      {result && (
        <section id="result-section" className="py-12 md:py-24 bg-white border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center gap-4 mb-8 md:mb-12">
              <div className="h-px bg-gray-100 flex-grow"></div>
              <h2 className="text-xl md:text-2xl font-semibold text-gray-900 text-center px-2 md:px-4 tracking-tight">Your Analysis Results</h2>
              <div className="h-px bg-gray-100 flex-grow"></div>
            </div>
            <PlantCard result={result} />
          </div>
        </section>
      )}

      {!result && (
        <section className="py-12 md:py-24 bg-white border-t border-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-10 md:mb-16">
              <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-3 md:mb-4 tracking-tight">Why use FloraGuide?</h2>
              <p className="text-gray-500 max-w-2xl mx-auto text-sm md:text-lg px-4">We combine professional horticultural expertise with cutting-edge AI to provide the best care for your plants.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-4 md:gap-8">
              <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 transition-all hover:bg-gray-50">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 mb-4 md:mb-6">
                  <i className="fas fa-search text-xl"></i>
                </div>
                <h3 className="text-lg md:text-xl font-semibold mb-2 md:mb-3">Instant ID</h3>
                <p className="text-gray-500 leading-relaxed text-sm md:text-base">Take a photo and our AI identifies your plant in seconds with incredible detail.</p>
              </div>
              <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 transition-all hover:bg-gray-50">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-4 md:mb-6">
                  <i className="fas fa-droplet text-xl"></i>
                </div>
                <h3 className="text-lg md:text-xl font-semibold mb-2 md:mb-3">Care Guides</h3>
                <p className="text-gray-500 leading-relaxed text-sm md:text-base">Personalized watering schedules, light requirements, and soil tips for your plant.</p>
              </div>
              <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 transition-all hover:bg-gray-50">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 mb-4 md:mb-6">
                  <i className="fas fa-comments text-xl"></i>
                </div>
                <h3 className="text-lg md:text-xl font-semibold mb-2 md:mb-3">Expert Support</h3>
                <p className="text-gray-500 leading-relaxed text-sm md:text-base">Chat with Flora, our AI Botanist, for help with pests, yellowing leaves, or tips.</p>
              </div>
            </div>
          </div>
        </section>
      )}

      <Chatbot />
    </Layout>
  );
};

export default App;
