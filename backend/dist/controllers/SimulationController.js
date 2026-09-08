"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SimulationController = void 0;
const prisma_1 = __importDefault(require("../database/prisma"));
class SimulationController {
    // Record a completed dispense event from the frontend simulation
    async dispense(req, res, next) {
        try {
            const { medicineId, slotId, quantity, successful, failureReason, scheduleId } = req.body;
            const event = await prisma_1.default.dispensingEvent.create({
                data: {
                    medicineId,
                    slotId: Number(slotId),
                    quantity: Number(quantity) || 1,
                    successful: Boolean(successful),
                    failureReason: failureReason || null,
                    scheduleId: scheduleId || null,
                },
            });
            if (successful) {
                // Decrement slot quantity
                await prisma_1.default.slot.update({
                    where: { id: Number(slotId) },
                    data: { quantity: { decrement: Number(quantity) || 1 } },
                });
            }
            // Log system event
            await prisma_1.default.systemEvent.create({
                data: {
                    type: successful ? 'DOSE_DISPENSED' : 'DOSE_FAILED',
                    description: successful
                        ? `Tablet dispensed from slot ${slotId}`
                        : `Dispense failed from slot ${slotId}: ${failureReason}`,
                    severity: successful ? 'INFO' : 'ERROR',
                    status: successful ? 'OK' : 'FAILED',
                    slotId: Number(slotId),
                    medicineId,
                },
            });
            res.status(201).json(event);
        }
        catch (e) {
            next(e);
        }
    }
    async home(_req, res, next) {
        try {
            await prisma_1.default.systemEvent.create({
                data: { type: 'HOME_REACHED', description: 'System returned to home position', severity: 'INFO', status: 'OK' },
            });
            res.json({ status: 'OK', message: 'Home position recorded' });
        }
        catch (e) {
            next(e);
        }
    }
    async reset(_req, res, next) {
        try {
            await prisma_1.default.systemEvent.create({
                data: { type: 'RESET', description: 'System reset performed', severity: 'INFO', status: 'OK' },
            });
            res.json({ status: 'OK', message: 'System reset recorded' });
        }
        catch (e) {
            next(e);
        }
    }
    async emergencyStop(_req, res, next) {
        try {
            await prisma_1.default.systemEvent.create({
                data: { type: 'EMERGENCY_STOP', description: 'Emergency stop activated', severity: 'CRITICAL', status: 'OK' },
            });
            res.json({ status: 'OK', message: 'Emergency stop recorded' });
        }
        catch (e) {
            next(e);
        }
    }
    async getAnalytics(_req, res, next) {
        try {
            const [total, successful, failed, byMedicine, recentEvents] = await Promise.all([
                prisma_1.default.dispensingEvent.count(),
                prisma_1.default.dispensingEvent.count({ where: { successful: true } }),
                prisma_1.default.dispensingEvent.count({ where: { successful: false } }),
                prisma_1.default.dispensingEvent.groupBy({
                    by: ['medicineId'],
                    _count: { id: true },
                    orderBy: { _count: { id: 'desc' } },
                    take: 5,
                }),
                prisma_1.default.dispensingEvent.findMany({
                    orderBy: { timestamp: 'desc' },
                    take: 30,
                    include: { medicine: true },
                }),
            ]);
            res.json({ total, successful, failed, byMedicine, recentEvents });
        }
        catch (e) {
            next(e);
        }
    }
}
exports.SimulationController = SimulationController;
//# sourceMappingURL=SimulationController.js.map