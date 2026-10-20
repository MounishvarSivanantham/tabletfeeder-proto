"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRouter = void 0;
const express_1 = require("express");
const AuthController_1 = require("../controllers/AuthController");
const router = (0, express_1.Router)();
exports.authRouter = router;
const controller = new AuthController_1.AuthController();
router.post('/verify-device', controller.verifyDevice.bind(controller));
router.post('/register', controller.register.bind(controller));
router.post('/login', controller.login.bind(controller));
router.post('/forgot-password', controller.forgotPassword.bind(controller));
router.post('/reset-password', controller.resetPassword.bind(controller));
//# sourceMappingURL=auth.js.map