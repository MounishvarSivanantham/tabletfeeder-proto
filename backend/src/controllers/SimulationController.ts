import { Request, Response, NextFunction } from 'express';
import prisma from '../database/prisma';

export class SimulationController {
  // Record a completed dispense event from the frontend simulation
  async dispense(req: Request, res: Response, next: NextFunction) {
    try {
      const { medicineId, slotId, quantity, successful, failureReason, scheduleId } = req.body;

      const event = await prisma.dispensingEvent.create({
        data: {
          medicineId,
          slotId: Number(slotId),
          quantity: Number(quantity) || 1,
          successful: Boolean(successful),
          failureReason: failureReason || null,
          scheduleId: scheduleId || null,
        },
      });

      if (successful) {
        // Decrement slot quantity
        await prisma.slot.update({
          where: { id: Number(slotId) },
          data: { quantity: { decrement: Number(quantity) || 1 } },
        });
      }

      // Log system event
      await prisma.systemEvent.create({
        data: {
          type: successful ? 'DOSE_DISPENSED' : 'DOSE_FAILED',
          description: successful
            ? `Tablet dispensed from slot ${slotId}`
            : `Dispense failed from slot ${slotId}: ${failureReason}`,
          severity: successful ? 'INFO' : 'ERROR',
          status: successful ? 'OK' : 'FAILED',
          slotId: Number(slotId),
          medicineId,
        },
      });

      res.status(201).json(event);
    } catch (e) { next(e); }
  }

  async home(_req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.systemEvent.create({
        data: { type: 'HOME_REACHED', description: 'System returned to home position', severity: 'INFO', status: 'OK' },
      });
      res.json({ status: 'OK', message: 'Home position recorded' });
    } catch (e) { next(e); }
  }

  async reset(_req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.systemEvent.create({
        data: { type: 'RESET', description: 'System reset performed', severity: 'INFO', status: 'OK' },
      });
      res.json({ status: 'OK', message: 'System reset recorded' });
    } catch (e) { next(e); }
  }

  async emergencyStop(_req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.systemEvent.create({
        data: { type: 'EMERGENCY_STOP', description: 'Emergency stop activated', severity: 'CRITICAL', status: 'OK' },
      });
      res.json({ status: 'OK', message: 'Emergency stop recorded' });
    } catch (e) { next(e); }
  }

  async getAnalytics(_req: Request, res: Response, next: NextFunction) {
    try {
      const [total, successful, failed, byMedicine, recentEvents] = await Promise.all([
        prisma.dispensingEvent.count(),
        prisma.dispensingEvent.count({ where: { successful: true } }),
        prisma.dispensingEvent.count({ where: { successful: false } }),
        prisma.dispensingEvent.groupBy({
          by: ['medicineId'],
          _count: { id: true },
          orderBy: { _count: { id: 'desc' } },
          take: 5,
        }),
        prisma.dispensingEvent.findMany({
          orderBy: { timestamp: 'desc' },
          take: 30,
          include: { medicine: true },
        }),
      ]);

      res.json({ total, successful, failed, byMedicine, recentEvents });
    } catch (e) { next(e); }
  }
}
