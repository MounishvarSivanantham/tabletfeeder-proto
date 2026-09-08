"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.simulationRouter = void 0;
const express_1 = require("express");
const SimulationController_1 = require("../controllers/SimulationController");
exports.simulationRouter = (0, express_1.Router)();
const ctrl = new SimulationController_1.SimulationController();
exports.simulationRouter.post('/dispense', ctrl.dispense.bind(ctrl));
exports.simulationRouter.post('/home', ctrl.home.bind(ctrl));
exports.simulationRouter.post('/reset', ctrl.reset.bind(ctrl));
exports.simulationRouter.post('/emergency-stop', ctrl.emergencyStop.bind(ctrl));
exports.simulationRouter.get('/analytics', ctrl.getAnalytics.bind(ctrl));
//# sourceMappingURL=simulation.js.map