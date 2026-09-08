"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding database...');
    // Clear existing data
    await prisma.dispensingEvent.deleteMany();
    await prisma.doseSchedule.deleteMany();
    await prisma.slot.deleteMany();
    await prisma.medicine.deleteMany();
    await prisma.systemEvent.deleteMany();
    // Create medicines
    const medicineA = await prisma.medicine.create({
        data: {
            id: 'med-a',
            name: 'Medicine Alpha',
            dosage: 1,
            unit: 'tablet',
            tabletType: 'round',
            color: '#4ade80',
            lowStockThreshold: 3,
            active: true,
        },
    });
    const medicineB = await prisma.medicine.create({
        data: {
            id: 'med-b',
            name: 'Medicine Beta',
            dosage: 1,
            unit: 'tablet',
            tabletType: 'oval',
            color: '#60a5fa',
            lowStockThreshold: 3,
            active: true,
        },
    });
    const medicineC = await prisma.medicine.create({
        data: {
            id: 'med-c',
            name: 'Medicine Gamma',
            dosage: 1,
            unit: 'tablet',
            tabletType: 'round',
            color: '#f472b6',
            lowStockThreshold: 3,
            active: true,
        },
    });
    // Create 10 slots with demo data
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
    // Create schedules
    await prisma.doseSchedule.createMany({
        data: [
            {
                id: 'sch-1',
                medicineId: medicineA.id,
                slotId: 1,
                time: '08:00',
                quantity: 1,
                frequency: 'DAILY',
                enabled: true,
            },
            {
                id: 'sch-2',
                medicineId: medicineB.id,
                slotId: 2,
                time: '13:00',
                quantity: 1,
                frequency: 'DAILY',
                enabled: true,
            },
            {
                id: 'sch-3',
                medicineId: medicineA.id,
                slotId: 4,
                time: '20:00',
                quantity: 1,
                frequency: 'DAILY',
                enabled: true,
            },
            {
                id: 'sch-4',
                medicineId: medicineC.id,
                slotId: 3,
                time: '10:00',
                quantity: 1,
                frequency: 'DAILY',
                enabled: true,
            },
        ],
    });
    // Seed a startup event
    await prisma.systemEvent.create({
        data: {
            type: 'SYSTEM_STARTUP',
            description: 'System initialized with demo data',
            severity: 'INFO',
            status: 'OK',
        },
    });
    console.log('Seed complete.');
    console.log(`Created: 3 medicines, 10 slots, 4 schedules`);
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