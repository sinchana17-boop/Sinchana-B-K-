import { create } from 'zustand';

interface SafetyState {
  isSOSActive: boolean;
  currentLocation: { lat: number; lng: number } | null;
  emergencyContacts: { id: number; name: string; phone: string; relation?: string }[];
  userProfile: { name: string; phone: string };
  isRecording: boolean;
  isVoiceListening: boolean;
  riskLevel: 'Low' | 'Medium' | 'High';
  setSOSActive: (active: boolean) => void;
  setCurrentLocation: (loc: { lat: number; lng: number }) => void;
  setRecording: (recording: boolean) => void;
  setVoiceListening: (listening: boolean) => void;
  setRiskLevel: (level: 'Low' | 'Medium' | 'High') => void;
  fetchData: () => Promise<void>;
  updateProfile: (name: string, phone: string) => Promise<void>;
  addContact: (name: string, phone: string, relation: string) => Promise<void>;
  deleteContact: (id: number) => Promise<void>;
  reorderContacts: (contacts: { id: number; name: string; phone: string; relation?: string }[]) => Promise<void>;
}

export const useSafetyStore = create<SafetyState>((set, get) => ({
  isSOSActive: false,
  currentLocation: null,
  emergencyContacts: [],
  userProfile: { name: 'User', phone: '' },
  isRecording: false,
  isVoiceListening: false,
  riskLevel: 'Low',
  setSOSActive: (active) => set({ isSOSActive: active }),
  setCurrentLocation: (loc) => set({ currentLocation: loc }),
  setRecording: (recording) => set({ isRecording: recording }),
  setVoiceListening: (listening) => set({ isVoiceListening: listening }),
  setRiskLevel: (level) => set({ riskLevel: level }),
  
  fetchData: async () => {
    try {
      const [profileRes, contactsRes] = await Promise.all([
        fetch('/api/profile'),
        fetch('/api/contacts')
      ]);
      
      if (!profileRes.ok || !contactsRes.ok) {
        throw new Error(`Server error: Profile ${profileRes.status}, Contacts ${contactsRes.status}`);
      }

      const profile = await profileRes.json();
      const contacts = await contactsRes.json();
      set({ userProfile: profile, emergencyContacts: contacts });
    } catch (e) {
      console.error("Fetch error", e);
    }
  },

  updateProfile: async (name, phone) => {
    await fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone })
    });
    set({ userProfile: { name, phone } });
  },

  addContact: async (name, phone, relation) => {
    const res = await fetch('/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, relation })
    });
    const { id } = await res.json();
    set({ emergencyContacts: [...get().emergencyContacts, { id, name, phone, relation }] });
  },

  deleteContact: async (id) => {
    await fetch(`/api/contacts/${id}`, { method: 'DELETE' });
    set({ emergencyContacts: get().emergencyContacts.filter(c => c.id !== id) });
  },

  reorderContacts: async (contacts) => {
    set({ emergencyContacts: contacts });
    await fetch('/api/contacts/reorder', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: contacts.map(c => c.id) })
    });
  }
}));
