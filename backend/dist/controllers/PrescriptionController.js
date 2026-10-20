"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrescriptionController = void 0;
const prisma_1 = __importDefault(require("../database/prisma"));
const uuid_1 = require("uuid");
class PrescriptionController {
    // Step 1: AI Prescription Analysis (Handles uploaded image or sample clinical Rx)
    async analyze(req, res, next) {
        try {
            const { imageUrl, rawText } = req.body;
            // In real production, this routes to a Vision LLM / Medical OCR API.
            // Here we parse clinical text or sample prescriptions with intelligent rule-based parsing
            let parsedMedications = [];
            if (rawText && rawText.trim().length > 0) {
                // Parse custom user raw text
                parsedMedications = PrescriptionController.parseCustomPrescriptionText(rawText);
            }
            else {
                // High-fidelity clinical prescriptions as per user medical scenarios
                parsedMedications = [
                    {
                        name: 'Metformin HCl',
                        dosage: 500,
                        unit: 'mg',
                        tabletType: 'round',
                        color: '#10b981',
                        periods: ['MORNING', 'NIGHT'], // Taken twice a day
                        mealTiming: 'AFTER_FOOD',
                        quantityPerDose: 1,
                        recommendedSlot: 1,
                        dosesPerDay: 2,
                        monthlyRequirement: 60, // 2/day * 30 days = 60
                        slotCapacity: 10,
                        initialFillCount: 10,
                        estimatedRefills: 5,
                    },
                    {
                        name: 'Atorvastatin Calcium',
                        dosage: 20,
                        unit: 'mg',
                        tabletType: 'oval',
                        color: '#0284c7',
                        periods: ['NIGHT'], // Taken once a day at bedtime
                        mealTiming: 'AFTER_FOOD',
                        quantityPerDose: 1,
                        recommendedSlot: 2,
                        dosesPerDay: 1,
                        monthlyRequirement: 30, // 1/day * 30 days = 30
                        slotCapacity: 10,
                        initialFillCount: 10,
                        estimatedRefills: 2,
                    },
                    {
                        name: 'Lisinopril',
                        dosage: 10,
                        unit: 'mg',
                        tabletType: 'round',
                        color: '#ec4899',
                        periods: ['MORNING'], // Taken once a day
                        mealTiming: 'BEFORE_FOOD',
                        quantityPerDose: 1,
                        recommendedSlot: 3,
                        dosesPerDay: 1,
                        monthlyRequirement: 30, // 1/day * 30 days = 30
                        slotCapacity: 10,
                        initialFillCount: 10,
                        estimatedRefills: 2,
                    },
                ];
            }
            res.json({
                analysisId: (0, uuid_1.v4)(),
                prescriptionImage: imageUrl || '/assets/sample-prescription.png',
                confidenceScore: 0.98,
                patientName: 'Johnathan Miller',
                doctorName: 'Dr. Evelyn Reed, MD (Internal Medicine)',
                dateParsed: new Date().toISOString(),
                extractedMedications: parsedMedications,
                totalSlotsRequired: parsedMedications.length,
                summary: `Identified ${parsedMedications.length} prescriptions. Automatically assigned to Slots ${parsedMedications.map((m) => m.recommendedSlot).join(', ')}.`,
            });
        }
        catch (e) {
            next(e);
        }
    }
    // Step 2: User Authorization & Device Activation
    async authorize(req, res, next) {
        try {
            const { medications, userId } = req.body;
            if (!medications || !Array.isArray(medications) || medications.length === 0) {
                return res.status(400).json({ error: 'Medications list is required for authorization' });
            }
            // 1. Create prescription record
            const prescription = await prisma_1.default.prescription.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    userId: userId || 'usr-default',
                    imageUrl: '/assets/sample-prescription.png',
                    verified: true,
                    authorizedAt: new Date(),
                },
            });
            // Standard clinical time mappings for periods
            const PERIOD_TIMES = {
                MORNING: '08:00',
                AFTERNOON: '13:00',
                NIGHT: '20:00',
            };
            const createdMedicines = [];
            const createdSchedules = [];
            for (const med of medications) {
                // Create medicine
                const medicine = await prisma_1.default.medicine.create({
                    data: {
                        id: (0, uuid_1.v4)(),
                        prescriptionId: prescription.id,
                        name: med.name,
                        dosage: Number(med.dosage),
                        unit: med.unit || 'mg',
                        tabletType: med.tabletType || 'round',
                        color: med.color || '#4ade80',
                        lowStockThreshold: 3,
                        active: true,
                    },
                });
                createdMedicines.push(medicine);
                // Update assigned slot in rotary feeder
                await prisma_1.default.slot.upsert({
                    where: { id: med.recommendedSlot },
                    update: {
                        medicineId: medicine.id,
                        quantity: med.initialFillCount || 10,
                    },
                    create: {
                        id: med.recommendedSlot,
                        medicineId: medicine.id,
                        quantity: med.initialFillCount || 10,
                        capacity: 10,
                    },
                });
                // Create individual dose schedules for each period (e.g. MORNING and NIGHT)
                for (const period of med.periods) {
                    const scheduleTime = PERIOD_TIMES[period] ?? '08:00';
                    const schedule = await prisma_1.default.doseSchedule.create({
                        data: {
                            id: (0, uuid_1.v4)(),
                            medicineId: medicine.id,
                            slotId: med.recommendedSlot,
                            time: scheduleTime,
                            period,
                            mealTiming: med.mealTiming || 'AFTER_FOOD',
                            quantity: med.quantityPerDose || 1,
                            monthlyRequirement: med.monthlyRequirement || 30,
                            frequency: 'DAILY',
                            enabled: true,
                        },
                    });
                    createdSchedules.push(schedule);
                }
            }
            // Log system audit event
            await prisma_1.default.systemEvent.create({
                data: {
                    type: 'PRESCRIPTION_AUTHORIZED',
                    description: `AI Prescription authorized with ${createdMedicines.length} medicines and ${createdSchedules.length} period schedules`,
                    severity: 'INFO',
                    status: 'OK',
                },
            });
            res.status(201).json({
                success: true,
                message: 'Prescription authorized and rotary slots loaded successfully.',
                prescriptionId: prescription.id,
                medicinesCount: createdMedicines.length,
                schedulesCount: createdSchedules.length,
            });
        }
        catch (e) {
            next(e);
        }
    }
    // Simple parser fallback helper for custom text
    static parseCustomPrescriptionText(text) {
        const lines = text.split('\n').filter((l) => l.trim().length > 0);
        let slotCounter = 1;
        return lines.map((line, idx) => {
            const lower = line.toLowerCase();
            const periods = [];
            if (lower.includes('morning') || lower.includes('mrng') || lower.includes('am'))
                periods.push('MORNING');
            if (lower.includes('afternoon') || lower.includes('noon') || lower.includes('lunch'))
                periods.push('AFTERNOON');
            if (lower.includes('night') || lower.includes('evening') || lower.includes('pm') || lower.includes('bed'))
                periods.push('NIGHT');
            if (periods.length === 0)
                periods.push('MORNING');
            const mealTiming = lower.includes('before') ? 'BEFORE_FOOD' : 'AFTER_FOOD';
            const dosesPerDay = periods.length;
            const monthlyRequirement = dosesPerDay * 30;
            const colors = ['#10b981', '#0284c7', '#ec4899', '#f59e0b', '#8b5cf6'];
            const slot = slotCounter++;
            return {
                name: line.replace(/before food|after food|morning|night|afternoon/gi, '').trim() || `Prescribed Medication ${idx + 1}`,
                dosage: 500,
                unit: 'mg',
                tabletType: idx % 2 === 0 ? 'round' : 'oval',
                color: colors[idx % colors.length],
                periods,
                mealTiming,
                quantityPerDose: 1,
                recommendedSlot: slot,
                dosesPerDay,
                monthlyRequirement,
                slotCapacity: 10,
                initialFillCount: 10,
                estimatedRefills: Math.max(1, Math.ceil(monthlyRequirement / 10) - 1),
            };
        });
    }
}
exports.PrescriptionController = PrescriptionController;
//# sourceMappingURL=PrescriptionController.js.map