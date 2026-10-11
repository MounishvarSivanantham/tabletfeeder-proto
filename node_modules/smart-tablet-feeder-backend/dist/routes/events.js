"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventsRouter = void 0;
const express_1 = require("express");
const EventController_1 = require("../controllers/EventController");
exports.eventsRouter = (0, express_1.Router)();
const ctrl = new EventController_1.EventController();
exports.eventsRouter.get('/', ctrl.getAll.bind(ctrl));
exports.eventsRouter.post('/', ctrl.create.bind(ctrl));
exports.eventsRouter.delete('/', ctrl.clearAll.bind(ctrl));
//# sourceMappingURL=events.js.map