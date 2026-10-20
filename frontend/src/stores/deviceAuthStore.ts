import { create } from 'zustand';
import { authApi } from '../services/api';

export interface PairedDevice {
  deviceUid: string;
  model: string;
  isPaired: boolean;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
}

interface DeviceAuthState {
  pairedDevice: PairedDevice | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  selectedMode: 'AUTO' | 'MANUAL' | null;
  loading: boolean;
  error: string | null;

  // Actions
  verifyDevice: (deviceUid: string) => Promise<boolean>;
  pairDemoDevice: () => Promise<void>;
  register: (password: string, fullName: string, email: string, phone?: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  forgotPassword: (email: string) => Promise<{ success: boolean; demoCode?: string; message: string }>;
  resetPassword: (email: string, resetToken: string, newPassword: string) => Promise<boolean>;
  setOperatingMode: (mode: 'AUTO' | 'MANUAL' | null) => void;
  clearError: () => void;
}

const STORAGE_KEY_AUTH = 'stf_device_auth_v2';

const loadPersisted = (): { pairedDevice: PairedDevice | null; user: AuthUser | null; mode: 'AUTO' | 'MANUAL' | null } => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_AUTH);
    if (!raw) {
      // Default to prototype demo device so the simulator is instantly testable
      return {
        pairedDevice: { deviceUid: 'STF-8820-A1', model: 'STF-10X-REV2', isPaired: true },
        user: { id: 'usr-default', email: 'patient@health.org', fullName: 'Johnathan Miller' },
        mode: 'AUTO',
      };
    }
    return JSON.parse(raw);
  } catch {
    return {
      pairedDevice: { deviceUid: 'STF-8820-A1', model: 'STF-10X-REV2', isPaired: true },
      user: { id: 'usr-default', email: 'patient@health.org', fullName: 'Johnathan Miller' },
      mode: 'AUTO',
    };
  }
};

const initialData = loadPersisted();

export const useDeviceAuthStore = create<DeviceAuthState>((set, get) => ({
  pairedDevice: initialData.pairedDevice,
  user: initialData.user,
  isAuthenticated: Boolean(initialData.user),
  selectedMode: initialData.mode,
  loading: false,
  error: null,

  clearError: () => set({ error: null }),

  verifyDevice: async (deviceUid: string) => {
    set({ loading: true, error: null });
    try {
      const res = await authApi.verifyDevice(deviceUid);
      const pairedDevice: PairedDevice = {
        deviceUid: res.deviceUid,
        model: res.model,
        isPaired: res.isPaired,
      };
      set({ pairedDevice, loading: false });
      localStorage.setItem(
        STORAGE_KEY_AUTH,
        JSON.stringify({ pairedDevice, user: get().user, mode: get().selectedMode })
      );
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || 'Failed to verify device';
      set({ error: msg, loading: false });
      return false;
    }
  },

  pairDemoDevice: async () => {
    await get().verifyDevice('STF-8820-A1');
  },

  register: async (password: string, fullName: string, email: string, phone?: string) => {
    const { pairedDevice } = get();
    if (!pairedDevice) {
      set({ error: 'Please scan the hardware QR code or enter a Unit ID first.' });
      return false;
    }
    set({ loading: true, error: null });
    try {
      const res = await authApi.register({
        deviceUid: pairedDevice.deviceUid,
        email,
        password,
        fullName,
        phone,
      });
      const user: AuthUser = res.user;
      set({
        user,
        isAuthenticated: true,
        loading: false,
        pairedDevice: { ...pairedDevice, isPaired: true },
      });
      localStorage.setItem(
        STORAGE_KEY_AUTH,
        JSON.stringify({ pairedDevice: get().pairedDevice, user, mode: get().selectedMode })
      );
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || 'Registration failed';
      set({ error: msg, loading: false });
      return false;
    }
  },

  login: async (email: string, password: string) => {
    set({ loading: true, error: null });
    try {
      const res = await authApi.login({ email, password });
      const user: AuthUser = res.user;
      const device: PairedDevice = res.device
        ? { deviceUid: res.device.deviceUid, model: res.device.model, isPaired: true }
        : get().pairedDevice || { deviceUid: 'STF-8820-A1', model: 'STF-10X-REV2', isPaired: true };

      set({
        user,
        isAuthenticated: true,
        pairedDevice: device,
        loading: false,
      });
      localStorage.setItem(
        STORAGE_KEY_AUTH,
        JSON.stringify({ pairedDevice: device, user, mode: get().selectedMode })
      );
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || 'Login failed';
      set({ error: msg, loading: false });
      return false;
    }
  },

  logout: () => {
    set({ user: null, isAuthenticated: false, selectedMode: null });
    localStorage.removeItem(STORAGE_KEY_AUTH);
  },

  forgotPassword: async (email: string) => {
    set({ loading: true, error: null });
    try {
      const res = await authApi.forgotPassword(email);
      set({ loading: false });
      return { success: true, demoCode: res.demoResetToken, message: res.message };
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || 'Password recovery failed';
      set({ error: msg, loading: false });
      return { success: false, message: msg };
    }
  },

  resetPassword: async (email: string, resetToken: string, newPassword: string) => {
    set({ loading: true, error: null });
    try {
      await authApi.resetPassword({ email, resetToken, newPassword });
      set({ loading: false });
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || 'Password reset failed';
      set({ error: msg, loading: false });
      return false;
    }
  },

  setOperatingMode: (mode: 'AUTO' | 'MANUAL' | null) => {
    set({ selectedMode: mode });
    localStorage.setItem(
      STORAGE_KEY_AUTH,
      JSON.stringify({ pairedDevice: get().pairedDevice, user: get().user, mode })
    );
  },
}));
