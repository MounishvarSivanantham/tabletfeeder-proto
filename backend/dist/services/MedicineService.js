"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MedicineService = void 0;
const prisma_1 = __importDefault(require("../database/prisma"));
const uuid_1 = require("uuid");
class MedicineService {
    findAll() {
        return prisma_1.default.medicine.findMany({ orderBy: { name: 'asc' } });
    }
    findById(id) {
        return prisma_1.default.medicine.findUnique({ where: { id } });
    }
    create(data) {
        return prisma_1.default.medicine.create({
            data: { id: (0, uuid_1.v4)(), ...data },
        });
    }
    update(id, data) {
        return prisma_1.default.medicine.update({ where: { id }, data });
    }
    remove(id) {
        return prisma_1.default.medicine.delete({ where: { id } });
    }
}
exports.MedicineService = MedicineService;
//# sourceMappingURL=MedicineService.js.map