"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.schedulesRouter = void 0;
const express_1 = require("express");
const ScheduleController_1 = require("../controllers/ScheduleController");
exports.schedulesRouter = (0, express_1.Router)();
const ctrl = new ScheduleController_1.ScheduleController();
exports.schedulesRouter.get('/', ctrl.getAll.bind(ctrl));
exports.schedulesRouter.get('/:id', ctrl.getById.bind(ctrl));
exports.schedulesRouter.post('/', ctrl.create.bind(ctrl));
exports.schedulesRouter.put('/:id', ctrl.update.bind(ctrl));
exports.schedulesRouter.delete('/:id', ctrl.remove.bind(ctrl));
//# sourceMappingURL=schedules.js.map