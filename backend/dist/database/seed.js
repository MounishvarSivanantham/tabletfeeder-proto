"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding database with Smart Tablet Feeder initial dataset...');
    // Clear existing data
    await prisma.dispensingEvent.deleteMany();
    await prisma.doseSchedule.deleteMany();
    await prisma.slot.deleteMany();
    await prisma.medicine.deleteMany();
    await prisma.prescription.deleteMany();
    await prisma.device.deleteMany();
    await prisma.user.deleteMany();
    await prisma.systemEvent.deleteMany();
    // 1. Create Default Registered User & Device (1-to-1 link)
    const user = await prisma.user.create({
        data: {
            id: 'usr-default',
            email: 'patient@health.org',
            passwordHash: 'demo123', // In prod, hashed with bcrypt
            fullName: 'Johnathan Miller',
            phone: '+1-555-019-2834',
        },
    });
    const device = await prisma.device.create({
        data: {
            id: 'dev-default',
            deviceUid: 'STF-8820-A1',
            model: 'STF-10X-REV2',
            userId: user.id,
        },
    });
    // 2. Create medicines with realistic clinical names & visual tags
    const medicineA = await prisma.medicine.create({
        data: {
            id: 'med-metformin',
            name: 'Metformin HCl',
            dosage: 500,
            unit: 'mg',
            tabletType: 'round',
            color: '#10b981',
            lowStockThreshold: 3,
            active: true,
        },
    });
    const medicineB = await prisma.medicine.create({
        data: {
            id: 'med-atorvastatin',
            name: 'Atorvastatin Calcium',
            dosage: 20,
            unit: 'mg',
            tabletType: 'oval',
            color: '#0284c7',
            lowStockThreshold: 3,
            active: true,
        },
    });
    const medicineC = await prisma.medicine.create({
        data: {
            id: 'med-lisinopril',
            name: 'Lisinopril',
            dosage: 10,
            unit: 'mg',
            tabletType: 'round',
            color: '#ec4899',
            lowStockThreshold: 3,
            active: true,
        },
    });
    // 3. Create 10 slots
    const slotData = [
        { id: 1, medicineId: medicineA.id, quantity: 8 },
        { id: 2, medicineId: medicineB.id, quantity: 6 },
        { id: 3, medicineId: medicineC.id, quantity: 10 },
        { id: 4, medicineId: medicineA.id, quantity: 7 },
        { id: 5, medicineId: null, quantity: 0 },
        { id: 6, medicineId: medicineB.id, quantity: 5 },
        { id: 7, medicineId: medicineC.id, quantity: 9 },
        { id: 8, medicineId: medicineA.id, quantity: 4 },
        { id: 9, medicineId: medicineB.id, quantity: 10 },
        { id: 10, medicineId: medicineC.id, quantity: 3 },
    ];
    for (const slot of slotData) {
        await prisma.slot.create({
            data: {
                id: slot.id,
                medicineId: slot.medicineId,
                quantity: slot.quantity,
                capacity: 10,
            },
        });
    }
    // 4. Create Schedules with Meal & Period Timings (Auto-calculated monthly dosages)
    await prisma.doseSchedule.createMany({
        data: [
            {
                id: 'sch-1',
                medicineId: medicineA.id,
                slotId: 1,
                time: '08:00',
                period: 'MORNING',
                mealTiming: 'AFTER_FOOD',
                quantity: 1,
                monthlyRequirement: 60, // 2 times/day (morning + night) * 30 days = 60
                frequency: 'DAILY',
                enabled: true,
            },
            {
                id: 'sch-2',
                medicineId: medicineB.id,
                slotId: 2,
                time: '13:00',
                period: 'AFTERNOON',
                mealTiming: 'AFTER_FOOD',
                quantity: 1,
                monthlyRequirement: 30, // 1 time/day * 30 days = 30
                frequency: 'DAILY',
                enabled: true,
            },
            {
                id: 'sch-3',
                medicineId: medicineA.id,
                slotId: 1,
                time: '20:00',
                period: 'NIGHT',
                mealTiming: 'AFTER_FOOD',
                quantity: 1,
                monthlyRequirement: 60, // Part of the 60 total
                frequency: 'DAILY',
                enabled: true,
            },
            {
                id: 'sch-4',
                medicineId: medicineC.id,
                slotId: 3,
                time: '08:00',
                period: 'MORNING',
                mealTiming: 'BEFORE_FOOD',
                quantity: 1,
                monthlyRequirement: 30, // 1 time/day * 30 days = 30
                frequency: 'DAILY',
                enabled: true,
            },
        ],
    });
    // 5. Seed a startup system event
    await prisma.systemEvent.create({
        data: {
            type: 'SYSTEM_STARTUP',
            description: `Device ${device.deviceUid} paired with user ${user.email}`,
            severity: 'INFO',
            status: 'OK',
        },
    });
    console.log('Seed complete.');
    console.log(`Paired: Device ${device.deviceUid} linked 1-to-1 with User ${user.email}`);
    console.log(`Created: 3 medicines, 10 slots, 4 meal-timed schedules`);
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map