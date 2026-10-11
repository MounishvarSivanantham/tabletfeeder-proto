"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.medicinesRouter = void 0;
const express_1 = require("express");
const MedicineController_1 = require("../controllers/MedicineController");
exports.medicinesRouter = (0, express_1.Router)();
const ctrl = new MedicineController_1.MedicineController();
exports.medicinesRouter.get('/', ctrl.getAll.bind(ctrl));
exports.medicinesRouter.get('/:id', ctrl.getById.bind(ctrl));
exports.medicinesRouter.post('/', ctrl.create.bind(ctrl));
exports.medicinesRouter.put('/:id', ctrl.update.bind(ctrl));
exports.medicinesRouter.delete('/:id', ctrl.remove.bind(ctrl));
//# sourceMappingURL=medicines.js.map