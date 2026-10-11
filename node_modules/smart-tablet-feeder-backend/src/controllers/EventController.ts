import { Request, Response, NextFunction } from 'express';
import prisma from '../database/prisma';

export class EventController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const severity = req.query.severity as string | undefined;
      const type = req.query.type as string | undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 500;

      const events = await prisma.systemEvent.findMany({
        where: {
          ...(severity ? { severity } : {}),
          ...(type ? { type } : {}),
        },
        orderBy: { timestamp: 'desc' },
        take: limit,
      });
      res.json(events);
    } catch (e) { next(e); }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const event = await prisma.systemEvent.create({ data: req.body });
      res.status(201).json(event);
    } catch (e) { next(e); }
  }

  async clearAll(_req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.systemEvent.deleteMany();
      res.status(204).send();
    } catch (e) { next(e); }
  }
}
