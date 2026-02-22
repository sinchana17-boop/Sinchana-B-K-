import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Phone, MapPin, Mic, AlertTriangle, User, Settings, Home, Navigation, Video, Info } from 'lucide-react';
import { useSafetyStore } from './store/safetyStore';
import { detectRiskZone } from './services/geminiService';

// Components
import SOSButton from './components/SOSButton';
import SafetyMap from './components/SafetyMap';
import SafePlaces from './components/SafePlaces';
import VoiceTrigger from './components/VoiceTrigger';
import RiskAlert from './components/RiskAlert';
import GuardianDashboard from './components/GuardianDashboard';
import ProfileSettings from './components/ProfileSettings';

export default function App() {
  const [activeTab, setActiveTab] = useState('map');
  const [language, setLanguage] = useState<'en' | 'kn'>('en');
  const { isSOSActive, setSOSActive, setCurrentLocation, setRiskLevel, riskLevel, fetchData, userProfile, isVoiceListening } = useSafetyStore();

  const t = {
    en: {
      welcome: "Welcome to NariShield",
      emergency: "Emergency Assistance",
      tapHelp: "Tap the button below for immediate help",
      safeRoute: "Safe Route",
      voiceTrigger: "Voice Trigger",
      guardians: "Guardians",
      risk: "Risk",
      home: "Home",
      map: "Map",
      tools: "Tools",
      profile: "Profile"
    },
    kn: {
      welcome: "ನಾರಿಶೀಲ್ಡ್‌ಗೆ ಸುಸ್ವಾಗತ",
      emergency: "ತುರ್ತು ಸಹಾಯ",
      tapHelp: "ತಕ್ಷಣದ ಸಹಾಯಕ್ಕಾಗಿ ಕೆಳಗಿನ ಬಟನ್ ಒತ್ತಿರಿ",
      safeRoute: "ಸುರಕ್ಷಿತ ಮಾರ್ಗ",
      voiceTrigger: "ಧ್ವನಿ ಪ್ರಚೋದಕ",
      guardians: "ರಕ್ಷಕರು",
      risk: "ಅಪಾಯ",
      home: "ಮನೆ",
      map: "ನಕ್ಷೆ",
      tools: "ಪರಿಕರಗಳು",
      profile: "ಪ್ರೊಫೈಲ್"
    }
  };

  useEffect(() => {
    fetchData();
    
    const initLocation = () => {
      if (navigator.geolocation) {
        // Get initial position immediately
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const loc = { lat: position.coords.latitude, lng: position.coords.longitude };
            setCurrentLocation(loc);
          },
          (error) => console.warn("Initial location fetch failed", error),
          { enableHighAccuracy: true }
        );

        // Watch for changes
        const watchId = navigator.geolocation.watchPosition(
          (position) => {
            const loc = { lat: position.coords.latitude, lng: position.coords.longitude };
            setCurrentLocation(loc);
            
            // Periodic risk check
            const checkRisk = async () => {
              try {
                const data = await detectRiskZone(loc, new Date().toLocaleTimeString());
                setRiskLevel(data.riskLevel);
              } catch (e) {
                console.error("Risk check failed", e);
              }
            };
            checkRisk();
          },
          (error) => {
            console.error("Location watch error:", error);
            if (error.code === 1) {
              // Permission denied - we'll show a UI hint instead of just an alert
            }
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
        return () => navigator.geolocation.clearWatch(watchId);
      }
    };

    initLocation();
  }, []);

  const { currentLocation: storeLocation } = useSafetyStore();

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden">
      {/* Location Permission Overlay */}
      <AnimatePresence>
        {!storeLocation && activeTab === 'map' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <div className="bg-white rounded-3xl p-8 max-w-xs w-full text-center space-y-4 shadow-2xl">
              <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                <MapPin className="text-primary w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">Location Required</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                NariShield needs your location to provide real-time safety alerts and emergency tracking.
              </p>
              <button 
                onClick={() => window.location.reload()}
                className="w-full py-3 bg-primary text-white rounded-xl font-bold shadow-lg shadow-indigo-100 active:scale-95 transition-all"
              >
                Enable Location
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Header */}
      <header className="bg-white px-6 py-4 flex justify-between items-center border-b border-slate-100 shadow-sm z-10">
        <div className="flex items-center gap-2">
          <div className="bg-primary p-2 rounded-lg">
            <Shield className="text-white w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">NariShield</h1>
        </div>
        <div className="flex items-center gap-4">
          {isVoiceListening && (
            <div className="flex items-center gap-1 bg-red-50 px-2 py-1 rounded-full border border-red-100 animate-pulse">
              <Mic className="w-3 h-3 text-red-500" />
              <span className="text-[8px] font-bold text-red-600 uppercase">Listening</span>
            </div>
          )}
          <button 
            onClick={() => setLanguage(language === 'en' ? 'kn' : 'en')}
            className="text-[10px] font-bold bg-slate-100 px-2 py-1 rounded-md text-slate-500 hover:bg-slate-200 transition-colors"
          >
            {language === 'en' ? 'KN' : 'EN'}
          </button>
          <div className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${
            riskLevel === 'High' ? 'bg-red-100 text-red-600' : 
            riskLevel === 'Medium' ? 'bg-orange-100 text-orange-600' : 
            'bg-emerald-100 text-emerald-600'
          }`}>
            <div className={`w-2 h-2 rounded-full animate-pulse ${
              riskLevel === 'High' ? 'bg-red-600' : 
              riskLevel === 'Medium' ? 'bg-orange-600' : 
              'bg-emerald-600'
            }`} />
            {riskLevel} {t[language].risk}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24 relative">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-6 space-y-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-xl font-semibold text-slate-800">{t[language].emergency}</h2>
                <p className="text-slate-500 text-sm">{t[language].tapHelp}</p>
              </div>

              <div className="flex justify-center py-10">
                <SOSButton />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <QuickActionCard 
                  icon={<Navigation className="w-6 h-6 text-emerald-500" />}
                  label={t[language].safeRoute}
                  description="AI-guided safe paths"
                  onClick={() => setActiveTab('map')}
                />
                <QuickActionCard 
                  icon={<Mic className="w-6 h-6 text-purple-500" />}
                  label={t[language].voiceTrigger}
                  description="SOS via secret phrase"
                  onClick={() => setActiveTab('tools')}
                />
                <QuickActionCard 
                  icon={<User className="w-6 h-6 text-indigo-500" />}
                  label={t[language].guardians}
                  description="Manage trusted contacts"
                  onClick={() => setActiveTab('guardian')}
                />
                <QuickActionCard 
                  icon={<Settings className="w-6 h-6 text-slate-500" />}
                  label={t[language].profile}
                  description="Manage your profile"
                  onClick={() => setActiveTab('profile')}
                />
              </div>

              <RiskAlert />
            </motion.div>
          )}

          {activeTab === 'map' && (
            <motion.div 
              key="map"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col"
            >
              <div className="flex-1 relative">
                <SafetyMap />
              </div>
              <div className="bg-white p-4 border-t border-slate-100">
                <SafePlaces />
              </div>
            </motion.div>
          )}

          {activeTab === 'guardian' && (
            <motion.div 
              key="guardian"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              <GuardianDashboard />
            </motion.div>
          )}

          {activeTab === 'tools' && (
            <motion.div 
              key="tools"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6 space-y-6"
            >
              <h2 className="text-xl font-bold text-slate-800">Safety Tools</h2>
              <VoiceTrigger />
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-4">
                <div className="flex items-center gap-3">
                  <Video className="text-primary w-5 h-5" />
                  <h3 className="font-semibold">Emergency Recording</h3>
                </div>
                <p className="text-sm text-slate-500">Automatically records audio and video when SOS is triggered and uploads it to secure cloud storage.</p>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <span className="text-sm font-medium">Auto-upload enabled</span>
                  <div className="w-10 h-5 bg-primary rounded-full relative">
                    <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          {activeTab === 'profile' && (
            <motion.div 
              key="profile"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              <ProfileSettings />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-6 py-3 flex justify-between items-center shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-20">
        <NavButton active={activeTab === 'home'} icon={<Home />} label={t[language].home} onClick={() => setActiveTab('home')} />
        <NavButton active={activeTab === 'map'} icon={<MapPin />} label={t[language].map} onClick={() => setActiveTab('map')} />
        <NavButton active={activeTab === 'guardian'} icon={<User />} label={t[language].guardians} onClick={() => setActiveTab('guardian')} />
        <NavButton active={activeTab === 'profile'} icon={<Settings />} label={t[language].profile} onClick={() => setActiveTab('profile')} />
      </nav>

      {/* Modals */}
      <VoiceTrigger hidden />
    </div>
  );
}

function NavButton({ active, icon, label, onClick }: { active: boolean, icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-primary scale-110' : 'text-slate-400 hover:text-indigo-400'}`}
    >
      {React.cloneElement(icon as React.ReactElement, { className: 'w-6 h-6' })}
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
    </button>
  );
}

function QuickActionCard({ icon, label, description, onClick }: { icon: React.ReactNode, label: string, description: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all text-left flex flex-col gap-2 group active:scale-95"
    >
      <div className="p-2 bg-slate-50 rounded-xl w-fit group-hover:bg-indigo-50 transition-colors">
        {icon}
      </div>
      <div>
        <h3 className="font-bold text-slate-800 text-sm">{label}</h3>
        <p className="text-[10px] text-slate-400 leading-tight">{description}</p>
      </div>
    </button>
  );
}
