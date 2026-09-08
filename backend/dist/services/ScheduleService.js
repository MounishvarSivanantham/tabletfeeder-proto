"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScheduleService = void 0;
const prisma_1 = __importDefault(require("../database/prisma"));
const uuid_1 = require("uuid");
class ScheduleService {
    findAll() {
        return prisma_1.default.doseSchedule.findMany({
            include: { medicine: true },
            orderBy: { time: 'asc' },
        });
    }
    findById(id) {
        return prisma_1.default.doseSchedule.findUnique({
            where: { id },
            include: { medicine: true },
        });
    }
    create(data) {
        return prisma_1.default.doseSchedule.create({
            data: { id: (0, uuid_1.v4)(), ...data },
            include: { medicine: true },
        });
    }
    update(id, data) {
        return prisma_1.default.doseSchedule.update({
            where: { id },
            data,
            include: { medicine: true },
        });
    }
    remove(id) {
        return prisma_1.default.doseSchedule.delete({ where: { id } });
    }
}
exports.ScheduleService = ScheduleService;
//# sourceMappingURL=ScheduleService.js.map