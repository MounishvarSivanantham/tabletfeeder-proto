"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prescriptionsRouter = void 0;
const express_1 = require("express");
const PrescriptionController_1 = require("../controllers/PrescriptionController");
const router = (0, express_1.Router)();
exports.prescriptionsRouter = router;
const controller = new PrescriptionController_1.PrescriptionController();
router.post('/analyze', controller.analyze.bind(controller));
router.post('/authorize', controller.authorize.bind(controller));
//# sourceMappingURL=prescriptions.js.map