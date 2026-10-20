import prisma from '../database/prisma';
import { v4 as uuidv4 } from 'uuid';

export class ScheduleService {
  findAll() {
    return prisma.doseSchedule.findMany({
      include: { medicine: true },
      orderBy: { time: 'asc' },
    });
  }

  findById(id: string) {
    return prisma.doseSchedule.findUnique({
      where: { id },
      include: { medicine: true },
    });
  }

  create(data: {
    medicineId: string;
    slotId: number;
    time: string;
    period?: string;
    mealTiming?: string;
    quantity?: number;
    monthlyRequirement?: number;
    frequency?: string;
    enabled?: boolean;
  }) {
    return prisma.doseSchedule.create({
      data: { id: uuidv4(), ...data },
      include: { medicine: true },
    });
  }

  update(id: string, data: Partial<{ time: string; period: string; mealTiming: string; quantity: number; monthlyRequirement: number; frequency: string; enabled: boolean; lastDispensed: Date }>) {
    return prisma.doseSchedule.update({
      where: { id },
      data,
      include: { medicine: true },
    });
  }

  remove(id: string) {
    return prisma.doseSchedule.delete({ where: { id } });
  }
}
