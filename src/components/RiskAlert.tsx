import React from 'react';
import { AlertTriangle, ShieldCheck, Map as MapIcon } from 'lucide-react';
import { useSafetyStore } from '../store/safetyStore';

export default function RiskAlert() {
  const { riskLevel } = useSafetyStore();

  if (riskLevel === 'Low') {
    return (
      <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 flex items-center gap-4">
        <div className="bg-emerald-500 p-2 rounded-xl">
          <ShieldCheck className="text-white w-6 h-6" />
        </div>
        <div>
          <h3 className="font-bold text-emerald-800 text-sm">Safe Zone</h3>
          <p className="text-[10px] text-emerald-600">You are in a high-safety area. AI monitoring active.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-4 rounded-2xl border flex items-center gap-4 animate-bounce-subtle ${
      riskLevel === 'High' ? 'bg-red-50 border-red-100' : 'bg-orange-50 border-orange-100'
    }`}>
      <div className={`p-2 rounded-xl ${
        riskLevel === 'High' ? 'bg-red-500' : 'bg-orange-500'
      }`}>
        <AlertTriangle className="text-white w-6 h-6" />
      </div>
      <div className="flex-1">
        <h3 className={`font-bold text-sm ${
          riskLevel === 'High' ? 'text-red-800' : 'text-orange-800'
        }`}>
          {riskLevel === 'High' ? 'High Risk Zone' : 'Caution Area'}
        </h3>
        <p className={`text-[10px] ${
          riskLevel === 'High' ? 'text-red-600' : 'text-orange-600'
        }`}>
          {riskLevel === 'High' 
            ? 'Entering low-safety zone. Suggesting alternate route.' 
            : 'Moderate risk detected. Stay alert and share live location.'}
        </p>
      </div>
      <button className={`p-2 rounded-lg ${
        riskLevel === 'High' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'
      }`}>
        <MapIcon className="w-5 h-5" />
      </button>
    </div>
  );
}
