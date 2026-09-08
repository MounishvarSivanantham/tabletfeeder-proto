import { Router } from 'express';
import { SimulationController } from '../controllers/SimulationController';

export const simulationRouter = Router();
const ctrl = new SimulationController();

simulationRouter.post('/dispense', ctrl.dispense.bind(ctrl));
simulationRouter.post('/home', ctrl.home.bind(ctrl));
simulationRouter.post('/reset', ctrl.reset.bind(ctrl));
simulationRouter.post('/emergency-stop', ctrl.emergencyStop.bind(ctrl));
simulationRouter.get('/analytics', ctrl.getAnalytics.bind(ctrl));
