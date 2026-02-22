import React from 'react';
import { Shield, Phone, MapPin, Star } from 'lucide-react';

const PLACES = [
  { name: 'Central Police Station', type: 'Police', distance: '0.8 km', rating: 4.8 },
  { name: 'City General Hospital', type: 'Hospital', distance: '1.2 km', rating: 4.5 },
  { name: 'Nari Shakti Help Center', type: 'Support', distance: '2.1 km', rating: 4.9 },
];

export default function SafePlaces() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Nearby Safe Places</h3>
        <button className="text-xs text-primary font-bold">View All</button>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {PLACES.map((place, i) => (
          <div key={i} className="min-w-[200px] bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-2">
            <div className="flex justify-between items-start">
              <div className={`p-1.5 rounded-lg ${
                place.type === 'Police' ? 'bg-blue-100 text-blue-600' :
                place.type === 'Hospital' ? 'bg-red-100 text-red-600' :
                'bg-indigo-100 text-indigo-600'
              }`}>
                {place.type === 'Police' ? <Shield className="w-4 h-4" /> : 
                 place.type === 'Hospital' ? <Phone className="w-4 h-4" /> : 
                 <Star className="w-4 h-4" />}
              </div>
              <span className="text-[10px] font-bold text-slate-400">{place.distance}</span>
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800 truncate">{place.name}</h4>
              <div className="flex items-center gap-1 mt-1">
                <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                <span className="text-[10px] font-bold text-slate-500">{place.rating}</span>
              </div>
            </div>
            <button className="w-full py-1.5 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-primary hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-1">
              <MapPin className="w-3 h-3" /> Navigate
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
