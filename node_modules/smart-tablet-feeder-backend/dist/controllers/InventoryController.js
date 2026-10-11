"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryController = void 0;
const prisma_1 = __importDefault(require("../database/prisma"));
class InventoryController {
    async getAll(_req, res, next) {
        try {
            const slots = await prisma_1.default.slot.findMany({
                include: { medicine: true },
                orderBy: { id: 'asc' },
            });
            res.json(slots);
        }
        catch (e) {
            next(e);
        }
    }
    async refill(req, res, next) {
        try {
            const { slotId, medicineId, quantity } = req.body;
            if (!slotId || quantity == null) {
                return res.status(400).json({ error: 'slotId and quantity are required' });
            }
            const slot = await prisma_1.default.slot.update({
                where: { id: Number(slotId) },
                data: {
                    medicineId: medicineId || undefined,
                    quantity: { increment: Number(quantity) },
                },
                include: { medicine: true },
            });
            // Log event
            await prisma_1.default.systemEvent.create({
                data: {
                    type: 'REFILL',
                    description: `Slot ${slotId} refilled with ${quantity} tablets`,
                    severity: 'INFO',
                    status: 'OK',
                    slotId: Number(slotId),
                    medicineId: medicineId || undefined,
                },
            });
            res.json(slot);
        }
        catch (e) {
            next(e);
        }
    }
}
exports.InventoryController = InventoryController;
//# sourceMappingURL=InventoryController.js.map