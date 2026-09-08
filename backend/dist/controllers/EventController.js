"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventController = void 0;
const prisma_1 = __importDefault(require("../database/prisma"));
class EventController {
    async getAll(req, res, next) {
        try {
            const severity = req.query.severity;
            const type = req.query.type;
            const limit = req.query.limit ? parseInt(req.query.limit) : 500;
            const events = await prisma_1.default.systemEvent.findMany({
                where: {
                    ...(severity ? { severity } : {}),
                    ...(type ? { type } : {}),
                },
                orderBy: { timestamp: 'desc' },
                take: limit,
            });
            res.json(events);
        }
        catch (e) {
            next(e);
        }
    }
    async create(req, res, next) {
        try {
            const event = await prisma_1.default.systemEvent.create({ data: req.body });
            res.status(201).json(event);
        }
        catch (e) {
            next(e);
        }
    }
    async clearAll(_req, res, next) {
        try {
            await prisma_1.default.systemEvent.deleteMany();
            res.status(204).send();
        }
        catch (e) {
            next(e);
        }
    }
}
exports.EventController = EventController;
//# sourceMappingURL=EventController.js.map