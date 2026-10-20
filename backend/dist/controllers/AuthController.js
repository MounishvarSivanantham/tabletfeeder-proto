"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const prisma_1 = __importDefault(require("../database/prisma"));
const uuid_1 = require("uuid");
class AuthController {
    // Step 1: Verify Hardware QR Code or Unique Unit Code
    async verifyDevice(req, res, next) {
        try {
            const { deviceUid } = req.body;
            if (!deviceUid) {
                return res.status(400).json({ error: 'Device Unique ID (deviceUid) is required' });
            }
            const formattedUid = deviceUid.trim().toUpperCase();
            // Find or create device
            let device = await prisma_1.default.device.findUnique({
                where: { deviceUid: formattedUid },
                include: { user: true },
            });
            if (!device) {
                // Automatically register valid prototype hardware UID
                device = await prisma_1.default.device.create({
                    data: {
                        id: (0, uuid_1.v4)(),
                        deviceUid: formattedUid,
                        model: 'STF-10X-REV2',
                    },
                    include: { user: true },
                });
            }
            res.json({
                valid: true,
                deviceUid: device.deviceUid,
                model: device.model,
                isPaired: Boolean(device.userId),
                pairedUserEmail: device.user?.email ?? null,
            });
        }
        catch (e) {
            next(e);
        }
    }
    // Step 2: Register user credentials linked 1-to-1 to device
    async register(req, res, next) {
        try {
            const { deviceUid, email, password, fullName, phone } = req.body;
            if (!deviceUid || !email || !password || !fullName) {
                return res.status(400).json({ error: 'deviceUid, email, password, and fullName are required' });
            }
            const formattedUid = deviceUid.trim().toUpperCase();
            // Check if email already registered
            const existingUser = await prisma_1.default.user.findUnique({ where: { email } });
            if (existingUser) {
                return res.status(409).json({ error: 'An account with this email already exists' });
            }
            // Check if device is already paired to another user (1-to-1 enforcement)
            const device = await prisma_1.default.device.findUnique({ where: { deviceUid: formattedUid } });
            if (device && device.userId) {
                return res.status(403).json({ error: `Device ${formattedUid} is already paired to another account.` });
            }
            // Create user
            const user = await prisma_1.default.user.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    email,
                    passwordHash: password, // For simulation demo; in prod use bcrypt
                    fullName,
                    phone,
                },
            });
            // Bind device to user (or create and bind)
            const updatedDevice = await prisma_1.default.device.upsert({
                where: { deviceUid: formattedUid },
                update: { userId: user.id },
                create: {
                    id: (0, uuid_1.v4)(),
                    deviceUid: formattedUid,
                    model: 'STF-10X-REV2',
                    userId: user.id,
                },
            });
            // Log system event
            await prisma_1.default.systemEvent.create({
                data: {
                    type: 'DEVICE_PAIRED',
                    description: `Device ${formattedUid} registered and paired with ${email}`,
                    severity: 'INFO',
                    status: 'OK',
                },
            });
            res.status(201).json({
                message: 'Account created and device linked successfully',
                user: { id: user.id, email: user.email, fullName: user.fullName },
                device: { deviceUid: updatedDevice.deviceUid, model: updatedDevice.model },
            });
        }
        catch (e) {
            next(e);
        }
    }
    // Step 3: Login (1 device = 1 login credential)
    async login(req, res, next) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.status(400).json({ error: 'Email and password are required' });
            }
            const user = await prisma_1.default.user.findUnique({
                where: { email },
                include: { device: true },
            });
            if (!user || user.passwordHash !== password) {
                return res.status(401).json({ error: 'Invalid email or password' });
            }
            res.json({
                message: 'Login successful',
                user: {
                    id: user.id,
                    email: user.email,
                    fullName: user.fullName,
                    phone: user.phone,
                },
                device: user.device
                    ? { deviceUid: user.device.deviceUid, model: user.device.model }
                    : null,
            });
        }
        catch (e) {
            next(e);
        }
    }
    // Step 4: Forgot Password Recovery
    async forgotPassword(req, res, next) {
        try {
            const { email } = req.body;
            if (!email) {
                return res.status(400).json({ error: 'Email is required' });
            }
            const user = await prisma_1.default.user.findUnique({ where: { email } });
            if (!user) {
                return res.status(404).json({ error: 'No account found with this email' });
            }
            // Generate 6-digit recovery code
            const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
            const resetExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins
            await prisma_1.default.user.update({
                where: { id: user.id },
                data: { resetToken, resetExpires },
            });
            res.json({
                success: true,
                message: 'Password recovery code sent to your registered email',
                demoResetToken: resetToken, // Exposed for virtual prototype inspection
            });
        }
        catch (e) {
            next(e);
        }
    }
    // Step 5: Reset Password with recovery code
    async resetPassword(req, res, next) {
        try {
            const { email, resetToken, newPassword } = req.body;
            if (!email || !resetToken || !newPassword) {
                return res.status(400).json({ error: 'Email, resetToken, and newPassword are required' });
            }
            const user = await prisma_1.default.user.findUnique({ where: { email } });
            if (!user || user.resetToken !== resetToken) {
                return res.status(400).json({ error: 'Invalid or expired reset token' });
            }
            if (user.resetExpires && user.resetExpires < new Date()) {
                return res.status(400).json({ error: 'Reset code has expired. Please request a new one.' });
            }
            await prisma_1.default.user.update({
                where: { id: user.id },
                data: {
                    passwordHash: newPassword,
                    resetToken: null,
                    resetExpires: null,
                },
            });
            res.json({ success: true, message: 'Password updated successfully. You can now log in.' });
        }
        catch (e) {
            next(e);
        }
    }
}
exports.AuthController = AuthController;
//# sourceMappingURL=AuthController.js.map