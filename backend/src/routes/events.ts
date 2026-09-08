import { Router } from 'express';
import { EventController } from '../controllers/EventController';

export const eventsRouter = Router();
const ctrl = new EventController();

eventsRouter.get('/', ctrl.getAll.bind(ctrl));
eventsRouter.post('/', ctrl.create.bind(ctrl));
eventsRouter.delete('/', ctrl.clearAll.bind(ctrl));
