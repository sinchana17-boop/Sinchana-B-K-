import React, { useEffect, useState } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { Mic, MicOff, ShieldCheck } from 'lucide-react';
import { useSafetyStore } from '../store/safetyStore';

export default function VoiceTrigger({ hidden = false }: { hidden?: boolean }) {
  const { setSOSActive, setVoiceListening, isVoiceListening } = useSafetyStore();
  const triggerPhrases = ["nari help", "help help", "emergency sos", "save me"];

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  useEffect(() => {
    setVoiceListening(listening);
  }, [listening, setVoiceListening]);

  useEffect(() => {
    const lowerTranscript = transcript.toLowerCase();
    const triggered = triggerPhrases.some(phrase => lowerTranscript.includes(phrase));
    
    if (triggered) {
      setSOSActive(true);
      resetTranscript();
      // We don't need alert here as the SOSButton will show the confirmation modal
    }
  }, [transcript, setSOSActive, resetTranscript]);

  const toggleListening = () => {
    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      SpeechRecognition.startListening({ continuous: true });
    }
  };

  if (hidden) {
    return null;
  }

  if (!browserSupportsSpeechRecognition) {
    return (
      <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100">
        <p className="text-xs text-orange-600">Voice trigger is not supported in this browser.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${listening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-400'}`}>
            {listening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="font-semibold text-sm">Secret Voice Trigger</h3>
            <p className="text-[10px] text-slate-400">Phrases: {triggerPhrases.map(p => `"${p}"`).join(", ")}</p>
          </div>
        </div>
        <button 
          onClick={toggleListening}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
            listening ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-primary text-white'
          }`}
        >
          {listening ? 'Stop' : 'Enable'}
        </button>
      </div>

      {listening && (
        <div className="p-3 bg-slate-50 rounded-xl border border-dashed border-slate-200">
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Listening...</p>
          <p className="text-xs text-slate-600 italic">"{transcript || 'Say something...'}"</p>
        </div>
      )}

      <div className="flex items-center gap-2 text-[10px] text-slate-400 bg-emerald-50 p-2 rounded-lg border border-emerald-100">
        <ShieldCheck className="w-3 h-3 text-emerald-500" />
        <span>Works even when the screen is locked (if app is in background)</span>
      </div>
    </div>
  );
}
