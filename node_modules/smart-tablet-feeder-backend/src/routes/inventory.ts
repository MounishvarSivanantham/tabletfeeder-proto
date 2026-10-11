import { Router } from 'express';
import { InventoryController } from '../controllers/InventoryController';

export const inventoryRouter = Router();
const ctrl = new InventoryController();

inventoryRouter.get('/', ctrl.getAll.bind(ctrl));
inventoryRouter.post('/refill', ctrl.refill.bind(ctrl));
