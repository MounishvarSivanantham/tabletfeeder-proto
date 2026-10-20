import { create } from 'zustand';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  accessLevel: 'ALL_ACCESS' | 'OPERATOR' | 'READ_ONLY';
  sessionToken: string;
  loginTime: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: UserProfile | null;
  authModalOpen: boolean;
  authModalTab: 'login' | 'signup';
  authMessage: string | null;
  openAuthModal: (tab?: 'login' | 'signup', message?: string) => void;
  closeAuthModal: () => void;
  login: (email: string, password?: string) => Promise<boolean>;
  signup: (name: string, email: string, role: string, department: string) => Promise<boolean>;
  loginAsDemo: (rolePreset?: 'engineer' | 'pharmacist' | 'admin') => Promise<void>;
  logout: () => void;
}

const STORAGE_KEY = 'stf_auth_session';

const DEMO_PROFILES: Record<string, Omit<UserProfile, 'sessionToken' | 'loginTime'>> = {
  engineer: {
    id: 'OP-7029',
    name: 'Dr. Sarah Lin',
    email: 'sarah.lin@dispatch-medtech.org',
    role: 'Lead Mechatronics Systems Architect',
    department: 'Robotics & Hardware Verification',
    accessLevel: 'ALL_ACCESS',
  },
  pharmacist: {
    id: 'OP-4182',
    name: 'Marcus Vance, PharmD',
    email: 'm.vance@dispensary-ops.io',
    role: 'Chief Clinical Pharmacist',
    department: 'Pharmacotherapy & Safety Protocols',
    accessLevel: 'ALL_ACCESS',
  },
  admin: {
    id: 'ADM-001',
    name: 'Elena Rostova',
    email: 'e.rostova@autonomous-health.net',
    role: 'Chief Operational Director',
    department: 'Autonomous Device Directorate',
    accessLevel: 'ALL_ACCESS',
  },
};

const getStoredSession = (): UserProfile | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
};

const initialUser = getStoredSession();

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: Boolean(initialUser),
  user: initialUser,
  authModalOpen: false,
  authModalTab: 'login',
  authMessage: null,

  openAuthModal: (tab = 'login', message) =>
    set({
      authModalOpen: true,
      authModalTab: tab,
      authMessage: message ?? null,
    }),

  closeAuthModal: () =>
    set({
      authModalOpen: false,
      authMessage: null,
    }),

  login: async (email: string) => {
    // Generate an authorized session for any valid input or default operator
    const displayName = email.split('@')[0]
      .replace(/[._]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const user: UserProfile = {
      id: `OP-${Math.floor(1000 + Math.random() * 9000)}`,
      name: displayName.length > 2 ? displayName : 'Authorized Operator',
      email: email || 'operator@dispatch-medtech.org',
      role: 'Mechatronic Systems Specialist',
      department: 'Clinical Robotics Directorate',
      accessLevel: 'ALL_ACCESS',
      sessionToken: `stf_tok_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      loginTime: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    set({ isAuthenticated: true, user, authModalOpen: false, authMessage: null });
    return true;
  },

  signup: async (name: string, email: string, role: string, department: string) => {
    const user: UserProfile = {
      id: `OP-${Math.floor(1000 + Math.random() * 9000)}`,
      name: name || 'Certified Operator',
      email: email || 'operator@dispatch-medtech.org',
      role: role || 'Mechatronics Engineer',
      department: department || 'Virtual Twin Directorate',
      accessLevel: 'ALL_ACCESS',
      sessionToken: `stf_tok_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      loginTime: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    set({ isAuthenticated: true, user, authModalOpen: false, authMessage: null });
    return true;
  },

  loginAsDemo: async (rolePreset = 'engineer') => {
    const template = DEMO_PROFILES[rolePreset] ?? DEMO_PROFILES.engineer;
    const user: UserProfile = {
      ...template,
      sessionToken: `stf_demo_${Date.now()}`,
      loginTime: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    set({ isAuthenticated: true, user, authModalOpen: false, authMessage: null });
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEY);
    set({ isAuthenticated: false, user: null, authModalOpen: false, authMessage: null });
  },
}));
