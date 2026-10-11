"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MedicineController = void 0;
const MedicineService_1 = require("../services/MedicineService");
class MedicineController {
    constructor() {
        this.service = new MedicineService_1.MedicineService();
    }
    async getAll(_req, res, next) {
        try {
            const medicines = await this.service.findAll();
            res.json(medicines);
        }
        catch (e) {
            next(e);
        }
    }
    async getById(req, res, next) {
        try {
            const medicine = await this.service.findById(req.params.id);
            if (!medicine)
                return res.status(404).json({ error: 'Medicine not found' });
            res.json(medicine);
        }
        catch (e) {
            next(e);
        }
    }
    async create(req, res, next) {
        try {
            const medicine = await this.service.create(req.body);
            res.status(201).json(medicine);
        }
        catch (e) {
            next(e);
        }
    }
    async update(req, res, next) {
        try {
            const medicine = await this.service.update(req.params.id, req.body);
            res.json(medicine);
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
exports.MedicineController = MedicineController;
//# sourceMappingURL=MedicineController.js.map