import prisma from '../database/prisma';
import { v4 as uuidv4 } from 'uuid';

export class MedicineService {
  findAll() {
    return prisma.medicine.findMany({ orderBy: { name: 'asc' } });
  }

  findById(id: string) {
    return prisma.medicine.findUnique({ where: { id } });
  }

  create(data: {
    name: string;
    dosage: number;
    unit?: string;
    tabletType?: string;
    color?: string;
    lowStockThreshold?: number;
    active?: boolean;
  }) {
    return prisma.medicine.create({
      data: { id: uuidv4(), ...data },
    });
  }

  update(id: string, data: Partial<{ name: string; dosage: number; unit: string; tabletType: string; color: string; lowStockThreshold: number; active: boolean }>) {
    return prisma.medicine.update({ where: { id }, data });
  }

  remove(id: string) {
    return prisma.medicine.delete({ where: { id } });
  }
}
