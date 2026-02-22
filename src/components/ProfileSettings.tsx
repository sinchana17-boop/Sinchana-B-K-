import React, { useState, useEffect } from 'react';
import { User, Phone, Save, CheckCircle } from 'lucide-react';
import { useSafetyStore } from '../store/safetyStore';

export default function ProfileSettings() {
  const { userProfile, updateProfile } = useSafetyStore();
  const [name, setName] = useState(userProfile.name);
  const [phone, setPhone] = useState(userProfile.phone);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(userProfile.name);
    setPhone(userProfile.phone);
  }, [userProfile]);

  const handleSave = async () => {
    await updateProfile(name, phone);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto border-2 border-indigo-100">
          <User className="w-10 h-10 text-primary" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">My Profile</h2>
        <p className="text-xs text-slate-400">Personalize your safety identity</p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Full Name</label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-sm font-medium"
              placeholder="Your Name"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Phone Number</label>
          <div className="relative">
            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
            <input 
              type="tel" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-sm font-medium"
              placeholder="+91 00000 00000"
            />
          </div>
        </div>

        <button 
          onClick={handleSave}
          className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
            saved ? 'bg-emerald-500 text-white' : 'bg-primary text-white hover:bg-primary-dark'
          }`}
        >
          {saved ? (
            <>
              <CheckCircle className="w-4 h-4" /> Saved Successfully
            </>
          ) : (
            <>
              <Save className="w-4 h-4" /> Save Changes
            </>
          )}
        </button>
      </div>

      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
        <h3 className="text-xs font-bold text-slate-800 mb-2">Daily Safety Tip</h3>
        <p className="text-[10px] text-slate-500 leading-relaxed">
          Always keep your phone charged above 20% when traveling. NariShield will automatically notify your guardians if your battery drops below 15% during a trip.
        </p>
      </div>
    </div>
  );
}
