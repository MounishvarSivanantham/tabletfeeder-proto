import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';

const router = Router();
const controller = new AuthController();

router.post('/verify-device', controller.verifyDevice.bind(controller));
router.post('/register', controller.register.bind(controller));
router.post('/login', controller.login.bind(controller));
router.post('/forgot-password', controller.forgotPassword.bind(controller));
router.post('/reset-password', controller.resetPassword.bind(controller));

export { router as authRouter };
