import React, { useState } from 'react';
import { motion, Reorder } from 'motion/react';
import { User, MapPin, Phone, MessageSquare, Plus, Bell, Trash2, X, GripVertical } from 'lucide-react';
import { useSafetyStore } from '../store/safetyStore';

export default function GuardianDashboard() {
  const { emergencyContacts, addContact, deleteContact, reorderContacts } = useSafetyStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRelation, setNewRelation] = useState('');

  const handleAdd = async () => {
    if (newName && newPhone) {
      await addContact(newName, newPhone, newRelation);
      setNewName('');
      setNewPhone('');
      setNewRelation('');
      setShowAddModal(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Guardians</h2>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-primary p-2 rounded-full text-white shadow-lg shadow-indigo-100"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-800">Live Tracking Dashboard</h3>
          <div className="flex items-center gap-1 bg-emerald-100 px-2 py-0.5 rounded-full">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-[8px] font-bold text-emerald-600 uppercase">Active</span>
          </div>
        </div>
        <p className="text-[10px] text-slate-400">Your selected guardians can see your real-time location and receive instant alerts if SOS is triggered.</p>
        
        <div className="flex items-center gap-2">
          <div className="flex -space-x-3">
            {emergencyContacts.map((_, i) => (
              <div key={i} className="w-8 h-8 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center">
                <User className="w-4 h-4 text-slate-400" />
              </div>
            ))}
          </div>
          <span className="text-[10px] font-bold text-slate-500">+ {emergencyContacts.length} Active Guardians</span>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Trusted Contacts</h3>
          {emergencyContacts.length > 1 && (
            <span className="text-[9px] text-slate-400 italic">Drag to reorder (Primary at top)</span>
          )}
        </div>
        
        {emergencyContacts.length === 0 && (
          <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <p className="text-xs text-slate-400">No guardians added yet.</p>
          </div>
        )}

        <Reorder.Group 
          axis="y" 
          values={emergencyContacts} 
          onReorder={reorderContacts}
          className="space-y-3"
        >
          {emergencyContacts.map((guardian) => (
            <Reorder.Item 
              key={guardian.id} 
              value={guardian}
              className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between group hover:border-primary transition-colors cursor-grab active:cursor-grabbing"
            >
              <div className="flex items-center gap-3">
                <div className="text-slate-300 group-hover:text-slate-400 transition-colors">
                  <GripVertical className="w-4 h-4" />
                </div>
                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                  <User className="w-5 h-5 text-slate-400 group-hover:text-primary" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-800">{guardian.name}</h4>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-slate-400">{guardian.relation || 'Guardian'} • {guardian.phone}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteContact(guardian.id);
                  }}
                  className="p-2 bg-slate-50 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    window.location.href = `tel:${guardian.phone}`;
                  }}
                  className="p-2 bg-slate-50 rounded-lg text-slate-400 hover:text-primary hover:bg-primary-light transition-all"
                >
                  <Phone className="w-4 h-4" />
                </button>
              </div>
            </Reorder.Item>
          ))}
        </Reorder.Group>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800">Add Guardian</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400"><X /></button>
            </div>
            <div className="space-y-3">
              <input 
                placeholder="Name" 
                className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm"
                value={newName}
                onChange={e => setNewName(e.target.value)}
              />
              <input 
                placeholder="Phone Number" 
                className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm"
                value={newPhone}
                onChange={e => setNewPhone(e.target.value)}
              />
              <input 
                placeholder="Relation (e.g. Dad, Mom)" 
                className="w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm"
                value={newRelation}
                onChange={e => setNewRelation(e.target.value)}
              />
              <button 
                onClick={handleAdd}
                className="w-full py-3 bg-primary text-white rounded-xl font-bold shadow-lg shadow-indigo-100"
              >
                Add Contact
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10 space-y-3">
        <div className="flex items-center gap-2 text-primary">
          <Bell className="w-5 h-5" />
          <h3 className="font-bold text-sm">Alert Settings</h3>
        </div>
        <div className="space-y-2">
          <ToggleItem label="Notify on Low Battery" defaultChecked />
          <ToggleItem label="Notify on Risk Zone Entry" defaultChecked />
          <ToggleItem label="Notify on SOS Trigger" defaultChecked />
        </div>
      </div>
    </div>
  );
}

function ToggleItem({ label, defaultChecked = false }: { label: string, defaultChecked?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-slate-600">{label}</span>
      <div className={`w-8 h-4 rounded-full relative transition-colors ${defaultChecked ? 'bg-primary' : 'bg-slate-200'}`}>
        <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${defaultChecked ? 'right-0.5' : 'left-0.5'}`} />
      </div>
    </div>
  );
}
