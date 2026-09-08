"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inventoryRouter = void 0;
const express_1 = require("express");
const InventoryController_1 = require("../controllers/InventoryController");
exports.inventoryRouter = (0, express_1.Router)();
const ctrl = new InventoryController_1.InventoryController();
exports.inventoryRouter.get('/', ctrl.getAll.bind(ctrl));
exports.inventoryRouter.post('/refill', ctrl.refill.bind(ctrl));
//# sourceMappingURL=inventory.js.map