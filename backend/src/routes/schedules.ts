import { Router } from 'express';
import { ScheduleController } from '../controllers/ScheduleController';

export const schedulesRouter = Router();
const ctrl = new ScheduleController();

schedulesRouter.get('/', ctrl.getAll.bind(ctrl));
schedulesRouter.get('/:id', ctrl.getById.bind(ctrl));
schedulesRouter.post('/', ctrl.create.bind(ctrl));
schedulesRouter.put('/:id', ctrl.update.bind(ctrl));
schedulesRouter.delete('/:id', ctrl.remove.bind(ctrl));
