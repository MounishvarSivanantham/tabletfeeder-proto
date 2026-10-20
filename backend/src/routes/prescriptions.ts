import { Router } from 'express';
import { PrescriptionController } from '../controllers/PrescriptionController';

const router = Router();
const controller = new PrescriptionController();

router.post('/analyze', controller.analyze.bind(controller));
router.post('/authorize', controller.authorize.bind(controller));

export { router as prescriptionsRouter };
