import { Request, Response, NextFunction } from 'express';
import { ScheduleService } from '../services/ScheduleService';

export class ScheduleController {
  private service = new ScheduleService();

  async getAll(_req: Request, res: Response, next: NextFunction) {
    try { res.json(await this.service.findAll()); } catch (e) { next(e); }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const s = await this.service.findById(req.params.id as string);
      if (!s) return res.status(404).json({ error: 'Schedule not found' });
      res.json(s);
    } catch (e) { next(e); }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try { res.status(201).json(await this.service.create(req.body)); } catch (e) { next(e); }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try { res.json(await this.service.update(req.params.id as string, req.body)); } catch (e) { next(e); }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await this.service.remove(req.params.id as string);
      res.status(204).send();
    } catch (e) { next(e); }
  }
}
