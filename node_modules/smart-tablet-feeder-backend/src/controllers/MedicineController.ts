import { Request, Response, NextFunction } from 'express';
import { MedicineService } from '../services/MedicineService';

export class MedicineController {
  private service = new MedicineService();

  async getAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const medicines = await this.service.findAll();
      res.json(medicines);
    } catch (e) { next(e); }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const medicine = await this.service.findById(req.params.id as string);
      if (!medicine) return res.status(404).json({ error: 'Medicine not found' });
      res.json(medicine);
    } catch (e) { next(e); }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const medicine = await this.service.create(req.body);
      res.status(201).json(medicine);
    } catch (e) { next(e); }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const medicine = await this.service.update(req.params.id as string, req.body);
      res.json(medicine);
    } catch (e) { next(e); }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await this.service.remove(req.params.id as string);
      res.status(204).send();
    } catch (e) { next(e); }
  }
}
