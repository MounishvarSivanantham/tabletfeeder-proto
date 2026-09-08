"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScheduleController = void 0;
const ScheduleService_1 = require("../services/ScheduleService");
class ScheduleController {
    constructor() {
        this.service = new ScheduleService_1.ScheduleService();
    }
    async getAll(_req, res, next) {
        try {
            res.json(await this.service.findAll());
        }
        catch (e) {
            next(e);
        }
    }
    async getById(req, res, next) {
        try {
            const s = await this.service.findById(req.params.id);
            if (!s)
                return res.status(404).json({ error: 'Schedule not found' });
            res.json(s);
        }
        catch (e) {
            next(e);
        }
    }
    async create(req, res, next) {
        try {
            res.status(201).json(await this.service.create(req.body));
        }
        catch (e) {
            next(e);
        }
    }
    async update(req, res, next) {
        try {
            res.json(await this.service.update(req.params.id, req.body));
        }
        catch (e) {
            next(e);
        }
    }
    async remove(req, res, next) {
        try {
            await this.service.remove(req.params.id);
            res.status(204).send();
        }
        catch (e) {
            next(e);
        }
    }
}
exports.ScheduleController = ScheduleController;
//# sourceMappingURL=ScheduleController.js.map