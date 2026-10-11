import { Router } from 'express';
import { MedicineController } from '../controllers/MedicineController';

export const medicinesRouter = Router();
const ctrl = new MedicineController();

medicinesRouter.get('/', ctrl.getAll.bind(ctrl));
medicinesRouter.get('/:id', ctrl.getById.bind(ctrl));
medicinesRouter.post('/', ctrl.create.bind(ctrl));
medicinesRouter.put('/:id', ctrl.update.bind(ctrl));
medicinesRouter.delete('/:id', ctrl.remove.bind(ctrl));
