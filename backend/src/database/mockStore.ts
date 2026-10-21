import { v4 as uuidv4 } from 'uuid';

export interface MockUser {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  phone?: string | null;
  resetToken?: string | null;
  resetExpires?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface MockDevice {
  id: string;
  deviceUid: string;
  model: string;
  registeredAt: Date;
  userId?: string | null;
  user?: MockUser | null;
}

export interface MockMedicine {
  id: string;
  prescriptionId?: string | null;
  name: string;
  dosage: number;
  unit: string;
  tabletType: string;
  color: string;
  lowStockThreshold: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MockSlot {
  id: number;
  medicineId?: string | null;
  quantity: number;
  capacity: number;
  medicine?: MockMedicine | null;
}

export interface MockDoseSchedule {
  id: string;
  medicineId: string;
  slotId: number;
  time: string;
  period: string;
  mealTiming: string;
  quantity: number;
  monthlyRequirement: number;
  frequency: string;
  enabled: boolean;
  lastDispensed?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  medicine?: MockMedicine | null;
}

export interface MockPrescription {
  id: string;
  userId: string;
  imageUrl: string;
  rawOcrText?: string | null;
  verified: boolean;
  authorizedAt?: Date | null;
  createdAt: Date;
  medicines?: MockMedicine[];
}

export interface MockDispensingEvent {
  id: string;
  timestamp: Date;
  scheduleId?: string | null;
  medicineId: string;
  slotId: number;
  quantity: number;
  successful: boolean;
  failureReason?: string | null;
  medicine?: MockMedicine | null;
}

export interface MockSystemEvent {
  id: string;
  timestamp: Date;
  type: string;
  description: string;
  severity: string;
  status: string;
  slotId?: number | null;
  medicineId?: string | null;
}

class MockDataStore {
  public users: Map<string, MockUser> = new Map();
  public devices: Map<string, MockDevice> = new Map();
  public medicines: Map<string, MockMedicine> = new Map();
  public slots: Map<number, MockSlot> = new Map();
  public schedules: Map<string, MockDoseSchedule> = new Map();
  public prescriptions: Map<string, MockPrescription> = new Map();
  public dispensingEvents: MockDispensingEvent[] = [];
  public systemEvents: MockSystemEvent[] = [];

  constructor() {
    this.seedDefaults();
  }

  private seedDefaults() {
    // 1. Default user & device
    const defaultUser: MockUser = {
      id: 'usr-default',
      email: 'patient@health.org',
      passwordHash: 'demo123',
      fullName: 'Johnathan Miller',
      phone: '+1-555-019-2834',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(defaultUser.id, defaultUser);

    const defaultDevice: MockDevice = {
      id: 'dev-default',
      deviceUid: 'STF-8820-A1',
      model: 'STF-10X-REV2',
      registeredAt: new Date(),
      userId: defaultUser.id,
      user: defaultUser,
    };
    this.devices.set(defaultDevice.deviceUid, defaultDevice);

    // 2. Default medicines
    const med1: MockMedicine = {
      id: 'med-metformin',
      name: 'Metformin HCl',
      dosage: 500,
      unit: 'mg',
      tabletType: 'round',
      color: '#10b981',
      lowStockThreshold: 3,
      active: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const med2: MockMedicine = {
      id: 'med-atorvastatin',
      name: 'Atorvastatin Calcium',
      dosage: 20,
      unit: 'mg',
      tabletType: 'oval',
      color: '#0284c7',
      lowStockThreshold: 3,
      active: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const med3: MockMedicine = {
      id: 'med-lisinopril',
      name: 'Lisinopril',
      dosage: 10,
      unit: 'mg',
      tabletType: 'round',
      color: '#ec4899',
      lowStockThreshold: 3,
      active: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.medicines.set(med1.id, med1);
    this.medicines.set(med2.id, med2);
    this.medicines.set(med3.id, med3);

    // 3. 10 Rotary slots
    const slotConfigs = [
      { id: 1, medicineId: med1.id, quantity: 8 },
      { id: 2, medicineId: med2.id, quantity: 6 },
      { id: 3, medicineId: med3.id, quantity: 10 },
      { id: 4, medicineId: med1.id, quantity: 7 },
      { id: 5, medicineId: null, quantity: 0 },
      { id: 6, medicineId: med2.id, quantity: 5 },
      { id: 7, medicineId: med3.id, quantity: 9 },
      { id: 8, medicineId: med1.id, quantity: 4 },
      { id: 9, medicineId: med2.id, quantity: 10 },
      { id: 10, medicineId: med3.id, quantity: 3 },
    ];

    for (const sc of slotConfigs) {
      this.slots.set(sc.id, {
        id: sc.id,
        medicineId: sc.medicineId,
        quantity: sc.quantity,
        capacity: 10,
        medicine: sc.medicineId ? this.medicines.get(sc.medicineId) || null : null,
      });
    }

    // 4. Default schedules
    const defaultSchedules: MockDoseSchedule[] = [
      {
        id: 'sch-1',
        medicineId: med1.id,
        slotId: 1,
        time: '08:00',
        period: 'MORNING',
        mealTiming: 'AFTER_FOOD',
        quantity: 1,
        monthlyRequirement: 60,
        frequency: 'DAILY',
        enabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        medicine: med1,
      },
      {
        id: 'sch-2',
        medicineId: med2.id,
        slotId: 2,
        time: '13:00',
        period: 'AFTERNOON',
        mealTiming: 'AFTER_FOOD',
        quantity: 1,
        monthlyRequirement: 30,
        frequency: 'DAILY',
        enabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        medicine: med2,
      },
      {
        id: 'sch-3',
        medicineId: med1.id,
        slotId: 1,
        time: '20:00',
        period: 'NIGHT',
        mealTiming: 'AFTER_FOOD',
        quantity: 1,
        monthlyRequirement: 60,
        frequency: 'DAILY',
        enabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        medicine: med1,
      },
      {
        id: 'sch-4',
        medicineId: med3.id,
        slotId: 3,
        time: '08:00',
        period: 'MORNING',
        mealTiming: 'BEFORE_FOOD',
        quantity: 1,
        monthlyRequirement: 30,
        frequency: 'DAILY',
        enabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        medicine: med3,
      },
    ];

    for (const sch of defaultSchedules) {
      this.schedules.set(sch.id, sch);
    }

    // 5. Initial system events
    this.systemEvents.push({
      id: uuidv4(),
      timestamp: new Date(),
      type: 'SYSTEM_STARTUP',
      description: `Device ${defaultDevice.deviceUid} paired with user ${defaultUser.email}`,
      severity: 'INFO',
      status: 'OK',
    });
  }

  // --- Helpers to resolve relations ---
  private attachMedicineToSlot(slot: MockSlot): MockSlot {
    return {
      ...slot,
      medicine: slot.medicineId ? this.medicines.get(slot.medicineId) || null : null,
    };
  }

  private attachMedicineToSchedule(sch: MockDoseSchedule): MockDoseSchedule {
    return {
      ...sch,
      medicine: this.medicines.get(sch.medicineId) || null,
    };
  }

  // --- API mirroring Prisma ---
  public get api() {
    return {
      user: {
        findUnique: async ({ where }: { where: { id?: string; email?: string } }) => {
          if (where.id) return this.users.get(where.id) || null;
          if (where.email) {
            for (const u of this.users.values()) {
              if (u.email.toLowerCase() === where.email.toLowerCase()) return u;
            }
          }
          return null;
        },
        create: async ({ data }: { data: any }) => {
          const user: MockUser = {
            id: data.id || uuidv4(),
            email: data.email,
            passwordHash: data.passwordHash,
            fullName: data.fullName,
            phone: data.phone || null,
            resetToken: data.resetToken || null,
            resetExpires: data.resetExpires || null,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          this.users.set(user.id, user);
          return user;
        },
        update: async ({ where, data }: { where: { id?: string; email?: string }; data: any }) => {
          const u = await this.api.user.findUnique({ where });
          if (!u) throw new Error('User not found');
          Object.assign(u, data, { updatedAt: new Date() });
          return u;
        },
      },

      device: {
        findUnique: async ({ where, include }: { where: { deviceUid?: string; id?: string }; include?: any }) => {
          let dev: MockDevice | null = null;
          if (where.deviceUid) {
            dev = this.devices.get(where.deviceUid.toUpperCase()) || null;
          } else if (where.id) {
            for (const d of this.devices.values()) {
              if (d.id === where.id) {
                dev = d;
                break;
              }
            }
          }
          if (dev && include?.user && dev.userId) {
            dev.user = this.users.get(dev.userId) || null;
          }
          return dev;
        },
        create: async ({ data, include }: { data: any; include?: any }) => {
          const uid = (data.deviceUid || '').toUpperCase();
          const dev: MockDevice = {
            id: data.id || uuidv4(),
            deviceUid: uid,
            model: data.model || 'STF-10X-REV2',
            registeredAt: new Date(),
            userId: data.userId || null,
          };
          if (dev.userId) {
            dev.user = this.users.get(dev.userId) || null;
          }
          this.devices.set(uid, dev);
          return dev;
        },
        update: async ({ where, data, include }: { where: { deviceUid?: string; id?: string }; data: any; include?: any }) => {
          const dev = await this.api.device.findUnique({ where, include });
          if (!dev) throw new Error('Device not found');
          Object.assign(dev, data);
          if (dev.userId) {
            dev.user = this.users.get(dev.userId) || null;
          }
          return dev;
        },
      },

      medicine: {
        findMany: async (args?: { orderBy?: any }) => {
          const list = Array.from(this.medicines.values());
          if (args?.orderBy?.name === 'asc') {
            list.sort((a, b) => a.name.localeCompare(b.name));
          }
          return list;
        },
        findUnique: async ({ where }: { where: { id: string } }) => {
          return this.medicines.get(where.id) || null;
        },
        create: async ({ data }: { data: any }) => {
          const med: MockMedicine = {
            id: data.id || uuidv4(),
            prescriptionId: data.prescriptionId || null,
            name: data.name,
            dosage: Number(data.dosage) || 500,
            unit: data.unit || 'mg',
            tabletType: data.tabletType || 'round',
            color: data.color || '#4ade80',
            lowStockThreshold: Number(data.lowStockThreshold) || 3,
            active: data.active !== undefined ? Boolean(data.active) : true,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          this.medicines.set(med.id, med);
          return med;
        },
        update: async ({ where, data }: { where: { id: string }; data: any }) => {
          const med = this.medicines.get(where.id);
          if (!med) throw new Error('Medicine not found');
          Object.assign(med, data, { updatedAt: new Date() });
          return med;
        },
        delete: async ({ where }: { where: { id: string } }) => {
          const med = this.medicines.get(where.id);
          this.medicines.delete(where.id);
          return med;
        },
      },

      slot: {
        findMany: async ({ include, orderBy }: { include?: any; orderBy?: any } = {}) => {
          let list = Array.from(this.slots.values());
          if (include?.medicine) {
            list = list.map((s) => this.attachMedicineToSlot(s));
          }
          if (orderBy?.id === 'asc') {
            list.sort((a, b) => a.id - b.id);
          }
          return list;
        },
        findUnique: async ({ where, include }: { where: { id: number }; include?: any }) => {
          const s = this.slots.get(where.id);
          if (!s) return null;
          return include?.medicine ? this.attachMedicineToSlot(s) : s;
        },
        create: async ({ data }: { data: any }) => {
          const slot: MockSlot = {
            id: Number(data.id),
            medicineId: data.medicineId || null,
            quantity: Number(data.quantity) || 0,
            capacity: Number(data.capacity) || 10,
          };
          this.slots.set(slot.id, slot);
          return this.attachMedicineToSlot(slot);
        },
        update: async ({ where, data, include }: { where: { id: number }; data: any; include?: any }) => {
          const s = this.slots.get(where.id);
          if (!s) throw new Error(`Slot ${where.id} not found`);
          if (data.quantity && typeof data.quantity === 'object') {
            if ('increment' in data.quantity) s.quantity += Number(data.quantity.increment);
            if ('decrement' in data.quantity) s.quantity -= Number(data.quantity.decrement);
          } else if (data.quantity !== undefined) {
            s.quantity = Number(data.quantity);
          }
          if (data.medicineId !== undefined) {
            s.medicineId = data.medicineId;
          }
          if (data.capacity !== undefined) {
            s.capacity = Number(data.capacity);
          }
          return include?.medicine ? this.attachMedicineToSlot(s) : s;
        },
        upsert: async ({ where, create, update }: { where: { id: number }; create: any; update: any }) => {
          if (this.slots.has(where.id)) {
            return this.api.slot.update({ where, data: update });
          } else {
            return this.api.slot.create({ data: create });
          }
        },
      },

      doseSchedule: {
        findMany: async ({ include, orderBy }: { include?: any; orderBy?: any } = {}) => {
          let list = Array.from(this.schedules.values());
          if (include?.medicine) {
            list = list.map((sch) => this.attachMedicineToSchedule(sch));
          }
          if (orderBy?.time === 'asc') {
            list.sort((a, b) => a.time.localeCompare(b.time));
          }
          return list;
        },
        findUnique: async ({ where, include }: { where: { id: string }; include?: any }) => {
          const sch = this.schedules.get(where.id);
          if (!sch) return null;
          return include?.medicine ? this.attachMedicineToSchedule(sch) : sch;
        },
        create: async ({ data, include }: { data: any; include?: any }) => {
          const sch: MockDoseSchedule = {
            id: data.id || uuidv4(),
            medicineId: data.medicineId,
            slotId: Number(data.slotId),
            time: data.time || '08:00',
            period: data.period || 'MORNING',
            mealTiming: data.mealTiming || 'AFTER_FOOD',
            quantity: Number(data.quantity) || 1,
            monthlyRequirement: Number(data.monthlyRequirement) || 30,
            frequency: data.frequency || 'DAILY',
            enabled: data.enabled !== undefined ? Boolean(data.enabled) : true,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          this.schedules.set(sch.id, sch);
          return include?.medicine ? this.attachMedicineToSchedule(sch) : sch;
        },
        createMany: async ({ data }: { data: any[] }) => {
          for (const item of data) {
            await this.api.doseSchedule.create({ data: item });
          }
          return { count: data.length };
        },
        update: async ({ where, data, include }: { where: { id: string }; data: any; include?: any }) => {
          const sch = this.schedules.get(where.id);
          if (!sch) throw new Error('Schedule not found');
          Object.assign(sch, data, { updatedAt: new Date() });
          return include?.medicine ? this.attachMedicineToSchedule(sch) : sch;
        },
        delete: async ({ where }: { where: { id: string } }) => {
          const sch = this.schedules.get(where.id);
          this.schedules.delete(where.id);
          return sch;
        },
        deleteMany: async () => {
          const count = this.schedules.size;
          this.schedules.clear();
          return { count };
        },
      },

      prescription: {
        findMany: async () => Array.from(this.prescriptions.values()),
        findUnique: async ({ where }: { where: { id: string } }) => this.prescriptions.get(where.id) || null,
        create: async ({ data }: { data: any }) => {
          // Ensure user exists
          const userId = data.userId || 'usr-default';
          if (!this.users.has(userId)) {
            await this.api.user.create({
              data: {
                id: userId,
                email: 'patient@health.org',
                passwordHash: 'demo123',
                fullName: 'Johnathan Miller',
              },
            });
          }

          const pres: MockPrescription = {
            id: data.id || uuidv4(),
            userId,
            imageUrl: data.imageUrl || '/assets/sample-prescription.png',
            rawOcrText: data.rawOcrText || null,
            verified: Boolean(data.verified),
            authorizedAt: data.authorizedAt || new Date(),
            createdAt: new Date(),
          };
          this.prescriptions.set(pres.id, pres);
          return pres;
        },
      },

      dispensingEvent: {
        create: async ({ data }: { data: any }) => {
          const evt: MockDispensingEvent = {
            id: data.id || uuidv4(),
            timestamp: new Date(),
            scheduleId: data.scheduleId || null,
            medicineId: data.medicineId,
            slotId: Number(data.slotId),
            quantity: Number(data.quantity) || 1,
            successful: Boolean(data.successful),
            failureReason: data.failureReason || null,
          };
          this.dispensingEvents.unshift(evt);
          return evt;
        },
        findMany: async (args?: { orderBy?: any; take?: number; include?: any }) => {
          let list = [...this.dispensingEvents];
          if (args?.include?.medicine) {
            list = list.map((e) => ({
              ...e,
              medicine: this.medicines.get(e.medicineId) || null,
            }));
          }
          if (args?.take) list = list.slice(0, args.take);
          return list;
        },
        count: async (args?: { where?: any }) => {
          if (!args?.where) return this.dispensingEvents.length;
          return this.dispensingEvents.filter((e) => {
            if (args.where.successful !== undefined && e.successful !== args.where.successful) return false;
            return true;
          }).length;
        },
        groupBy: async (args?: { by: string[]; _count: any; orderBy: any; take?: number }) => {
          const map: Record<string, number> = {};
          for (const ev of this.dispensingEvents) {
            map[ev.medicineId] = (map[ev.medicineId] || 0) + 1;
          }
          const res = Object.entries(map).map(([medId, cnt]) => ({
            medicineId: medId,
            _count: { id: cnt },
          }));
          res.sort((a, b) => b._count.id - a._count.id);
          return args?.take ? res.slice(0, args.take) : res;
        },
      },

      systemEvent: {
        create: async ({ data }: { data: any }) => {
          const evt: MockSystemEvent = {
            id: data.id || uuidv4(),
            timestamp: new Date(),
            type: data.type || 'INFO',
            description: data.description || '',
            severity: data.severity || 'INFO',
            status: data.status || 'OK',
            slotId: data.slotId ? Number(data.slotId) : null,
            medicineId: data.medicineId || null,
          };
          this.systemEvents.unshift(evt);
          return evt;
        },
        findMany: async (args?: { orderBy?: any; take?: number }) => {
          let list = [...this.systemEvents];
          if (args?.take) list = list.slice(0, args.take);
          return list;
        },
      },
    };
  }
}

export const mockStore = new MockDataStore();
