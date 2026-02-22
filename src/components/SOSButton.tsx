import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, ShieldAlert, Phone, Share2 } from 'lucide-react';
import { useSafetyStore } from '../store/safetyStore';

export default function SOSButton() {
  const { isSOSActive, setSOSActive, emergencyContacts, userProfile, currentLocation } = useSafetyStore();
  const [countdown, setCountdown] = useState<number | null>(null);
  const [currentContactIndex, setCurrentContactIndex] = useState(0);
  const [nextCallTimer, setNextCallTimer] = useState<number | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isInternalTrigger, setIsInternalTrigger] = useState(false);

  // React to global SOS state (e.g. from Voice Trigger)
  React.useEffect(() => {
    if (isSOSActive && !isInternalTrigger) {
      // If triggered externally (like voice), skip countdown and go to confirmation
      setShowConfirmModal(true);
    }
    if (!isSOSActive) {
      setNextCallTimer(null);
      setCurrentContactIndex(0);
      setIsInternalTrigger(false);
    }
  }, [isSOSActive, isInternalTrigger]);

  const handlePress = () => {
    if (isSOSActive) {
      setSOSActive(false);
      return;
    }

    setIsInternalTrigger(true);
    setCountdown(3);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev === 1) {
          clearInterval(interval);
          setCountdown(null);
          setShowConfirmModal(true);
          return null;
        }
        return prev ? prev - 1 : null;
      });
    }, 1000);
  };

  const confirmSOS = () => {
    setShowConfirmModal(false);
    setIsInternalTrigger(true);
    setSOSActive(true);
    triggerSOS(0);
  };

  const cancelSOS = () => {
    setShowConfirmModal(false);
    setCountdown(null);
  };

  const triggerSOS = (index: number) => {
    if (emergencyContacts.length === 0) {
      alert("No emergency contacts found! Please add your guardians in the Guardians tab.");
      setSOSActive(false);
      return;
    }

    const contact = emergencyContacts[index % emergencyContacts.length];
    const mapsUrl = currentLocation 
      ? `https://www.google.com/maps?q=${currentLocation.lat},${currentLocation.lng}`
      : 'Location not available';
    
    const message = `EMERGENCY! I am ${userProfile.name}. I need help. My current location: ${mapsUrl}`;

    // 1. Initiate real phone call
    const callUser = () => {
      window.location.href = `tel:${contact.phone}`;
    };

    // 2. Share location via SMS to ALL contacts
    const shareToAll = () => {
      const smsUrl = `sms:${emergencyContacts.map(c => c.phone).join(',')}?body=${encodeURIComponent(message)}`;
      window.location.href = smsUrl;
    };

    // Auto-call primary contact and share location via SMS
    setTimeout(() => {
      shareToAll();
      setTimeout(callUser, 1500); // Delay call slightly after SMS trigger
    }, 1000);
    
    // Start timer for next guardian if this one doesn't pick up
    if (emergencyContacts.length > 1) {
      setNextCallTimer(15); // 15 seconds to next call
      const nextTimer = setInterval(() => {
        setNextCallTimer((prev) => {
          if (prev === 1) {
            clearInterval(nextTimer);
            if (isSOSActive) {
              const nextIdx = (index + 1) % emergencyContacts.length;
              setCurrentContactIndex(nextIdx);
              triggerSOS(nextIdx);
            }
            return null;
          }
          return prev ? prev - 1 : null;
        });
      }, 1000);
    }
  };

  const handleNextCallManual = () => {
    const nextIdx = (currentContactIndex + 1) % emergencyContacts.length;
    setCurrentContactIndex(nextIdx);
    triggerSOS(nextIdx);
  };

  return (
    <div className="relative flex flex-col items-center">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.9 }}
        onClick={handlePress}
        className={`w-48 h-48 rounded-full flex flex-col items-center justify-center transition-all relative z-10 ${
          isSOSActive 
            ? 'bg-red-600 sos-button-glow' 
            : 'bg-primary shadow-xl hover:bg-primary-dark'
        }`}
      >
        {countdown !== null ? (
          <span className="text-6xl font-black text-white">{countdown}</span>
        ) : isSOSActive ? (
          <>
            <ShieldAlert className="w-16 h-16 text-white mb-2" />
            <span className="text-white font-black text-xl uppercase tracking-widest">Active</span>
          </>
        ) : (
          <>
            <AlertCircle className="w-16 h-16 text-white mb-2" />
            <span className="text-white font-black text-3xl uppercase tracking-widest">SOS</span>
          </>
        )}
      </motion.button>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-3xl p-8 shadow-2xl text-center space-y-6"
            >
              <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto">
                <ShieldAlert className="w-10 h-10 text-red-600" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-slate-800 tracking-tight">Confirm Emergency?</h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  This will immediately share your live location and call your guardians.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <button
                  onClick={confirmSOS}
                  className="w-full py-4 bg-red-600 text-white rounded-2xl font-bold shadow-lg shadow-red-200 active:scale-95 transition-all uppercase tracking-widest"
                >
                  Confirm & Share
                </button>
                <button
                  onClick={cancelSOS}
                  className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold active:scale-95 transition-all"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {isSOSActive && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 text-center space-y-3"
        >
          <div className="bg-white p-4 rounded-2xl border border-red-100 shadow-sm space-y-2">
            <p className="text-red-600 font-bold animate-pulse uppercase tracking-widest text-sm">Emergency Active</p>
            <div className="flex items-center justify-center gap-2 text-slate-700">
              <Phone className="w-4 h-4 text-emerald-500" />
              <span className="font-bold">Calling: {emergencyContacts[currentContactIndex]?.name}</span>
            </div>
            {nextCallTimer !== null && (
              <p className="text-[10px] text-slate-400">
                No answer? Calling next guardian in <span className="text-red-500 font-bold">{nextCallTimer}s</span>
              </p>
            )}
          </div>
          
          <div className="flex gap-2 justify-center">
            <button 
              onClick={() => window.location.href = `tel:${emergencyContacts[currentContactIndex]?.phone}`}
              className="bg-white border border-red-200 text-red-600 px-4 py-2 rounded-xl text-xs font-bold shadow-sm flex items-center gap-2"
            >
              <Phone className="w-4 h-4" /> Call Again
            </button>
            {emergencyContacts.length > 1 && (
              <button 
                onClick={handleNextCallManual}
                className="bg-primary text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm flex items-center gap-2"
              >
                <Phone className="w-4 h-4" /> Next Guardian
              </button>
            )}
          </div>

          <button 
            onClick={() => {
              setSOSActive(false);
              setNextCallTimer(null);
            }}
            className="mt-2 text-slate-400 text-xs underline block mx-auto hover:text-primary transition-colors"
          >
            Cancel Alert
          </button>
        </motion.div>
      )}
    </div>
  );
}
