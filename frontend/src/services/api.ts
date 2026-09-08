import axios from 'axios';
import type { Medicine, DoseSchedule, SystemEvent, TabletSlot } from '../types';

const api = axios.create({
  baseURL: (import.meta as any).env?.VITE_API_URL ?? 'http://localhost:3001',
  timeout: 10000,
});

// --- Medicines ---
export const medicinesApi = {
  getAll: () => api.get<Medicine[]>('/api/medicines').then((r) => r.data),
  getById: (id: string) => api.get<Medicine>(`/api/medicines/${id}`).then((r) => r.data),
  create: (data: Omit<Medicine, 'id'>) => api.post<Medicine>('/api/medicines', data).then((r) => r.data),
  update: (id: string, data: Partial<Medicine>) =>
    api.put<Medicine>(`/api/medicines/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/api/medicines/${id}`),
};

// --- Schedules ---
export const schedulesApi = {
  getAll: () => api.get<DoseSchedule[]>('/api/schedules').then((r) => r.data),
  create: (data: Omit<DoseSchedule, 'id'>) =>
    api.post<DoseSchedule>('/api/schedules', data).then((r) => r.data),
  update: (id: string, data: Partial<DoseSchedule>) =>
    api.put<DoseSchedule>(`/api/schedules/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/api/schedules/${id}`),
};

// --- Inventory ---
export const inventoryApi = {
  getAll: () => api.get<TabletSlot[]>('/api/inventory').then((r) => r.data),
  refill: (slotId: number, medicineId: string | undefined, quantity: number) =>
    api.post('/api/inventory/refill', { slotId, medicineId, quantity }).then((r) => r.data),
};

// --- Events ---
export const eventsApi = {
  getAll: (params?: { severity?: string; type?: string; limit?: number }) =>
    api.get<SystemEvent[]>('/api/events', { params }).then((r) => r.data),
  create: (event: Omit<SystemEvent, 'id' | 'timestamp'>) =>
    api.post<SystemEvent>('/api/events', event).then((r) => r.data),
  clearAll: () => api.delete('/api/events'),
};

// --- Simulation ---
export const simulationApi = {
  dispense: (data: {
    medicineId: string;
    slotId: number;
    quantity: number;
    successful: boolean;
    failureReason?: string;
    scheduleId?: string;
  }) => api.post('/api/simulation/dispense', data).then((r) => r.data),
  home: () => api.post('/api/simulation/home').then((r) => r.data),
  reset: () => api.post('/api/simulation/reset').then((r) => r.data),
  emergencyStop: () => api.post('/api/simulation/emergency-stop').then((r) => r.data),
  getAnalytics: () =>
    api.get<{
      total: number;
      successful: number;
      failed: number;
      byMedicine: Array<{ medicineId: string; _count: { id: number } }>;
      recentEvents: Array<{
        id: string;
        timestamp: string;
        successful: boolean;
        medicine: { name: string };
        slotId: number;
      }>;
    }>('/api/simulation/analytics').then((r) => r.data),
};

export default api;
