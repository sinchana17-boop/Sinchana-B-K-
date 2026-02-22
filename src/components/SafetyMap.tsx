import React from 'react';
import { MapPin, Shield, Navigation } from 'lucide-react';
import { useSafetyStore } from '../store/safetyStore';

export default function SafetyMap() {
  const { currentLocation } = useSafetyStore();

  return (
    <div className="w-full h-full bg-slate-100 flex items-center justify-center relative overflow-hidden">
      {/* Mock Map Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="grid grid-cols-12 h-full w-full">
          {Array.from({ length: 144 }).map((_, i) => (
            <div key={i} className="border border-slate-300" />
          ))}
        </div>
      </div>

      {/* User Location Marker */}
      {currentLocation && (
        <div className="relative z-10">
          <div className="absolute -inset-4 bg-primary/20 rounded-full animate-ping" />
          <div className="bg-primary p-2 rounded-full shadow-lg border-2 border-white relative">
            <MapPin className="text-white w-6 h-6" />
          </div>
        </div>
      )}

      {/* Safe Places Markers (Mock) */}
      <div className="absolute top-1/4 left-1/3 z-10">
        <SafeMarker type="Police" />
      </div>
      <div className="absolute bottom-1/3 right-1/4 z-10">
        <SafeMarker type="Hospital" />
      </div>
      <div className="absolute top-1/2 right-1/2 z-10">
        <SafeMarker type="Help Center" />
      </div>

      {/* Map Controls */}
      <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-10">
        <button className="bg-white p-3 rounded-full shadow-md text-slate-600 hover:text-primary">
          <Navigation className="w-6 h-6" />
        </button>
      </div>

      <div className="absolute top-4 left-4 right-4 z-10 flex flex-col gap-2">
        <div className="bg-white/90 backdrop-blur-sm p-3 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-3">
          <div className="bg-emerald-100 p-2 rounded-lg">
            <Shield className="text-emerald-600 w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800 uppercase tracking-tight">Safe Route Active</p>
            <p className="text-[10px] text-slate-500">Avoiding low-safety zones detected by AI</p>
          </div>
        </div>
        
        {currentLocation && (
          <div className="bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm border border-slate-100 w-fit mx-auto flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
            <span className="text-[9px] font-mono text-slate-600">
              {currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function SafeMarker({ type }: { type: string }) {
  return (
    <div className="group relative">
      <div className="bg-emerald-500 p-1.5 rounded-full shadow-md border-2 border-white cursor-pointer hover:scale-110 transition-transform">
        <Shield className="text-white w-4 h-4" />
      </div>
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-white px-2 py-1 rounded shadow-lg text-[10px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
        {type} Station
      </div>
    </div>
  );
}
