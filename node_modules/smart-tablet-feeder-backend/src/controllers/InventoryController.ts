import { Request, Response, NextFunction } from 'express';
import prisma from '../database/prisma';

export class InventoryController {
  async getAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const slots = await prisma.slot.findMany({
        include: { medicine: true },
        orderBy: { id: 'asc' },
      });
      res.json(slots);
    } catch (e) { next(e); }
  }

  async refill(req: Request, res: Response, next: NextFunction) {
    try {
      const { slotId, medicineId, quantity } = req.body as {
        slotId: number;
        medicineId: string;
        quantity: number;
      };
      if (!slotId || quantity == null) {
        return res.status(400).json({ error: 'slotId and quantity are required' });
      }
      const slot = await prisma.slot.update({
        where: { id: Number(slotId) },
        data: {
          medicineId: medicineId || undefined,
          quantity: { increment: Number(quantity) },
        },
        include: { medicine: true },
      });
      // Log event
      await prisma.systemEvent.create({
        data: {
          type: 'REFILL',
          description: `Slot ${slotId} refilled with ${quantity} tablets`,
          severity: 'INFO',
          status: 'OK',
          slotId: Number(slotId),
          medicineId: medicineId || undefined,
        },
      });
      res.json(slot);
    } catch (e) { next(e); }
  }
}
