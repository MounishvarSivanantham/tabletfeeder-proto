export declare class ScheduleService {
    findAll(): import(".prisma/client").Prisma.PrismaPromise<({
        medicine: {
            name: string;
            id: string;
            dosage: number;
            unit: string;
            tabletType: string;
            color: string;
            lowStockThreshold: number;
            active: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        medicineId: string;
        quantity: number;
        slotId: number;
        time: string;
        frequency: string;
        enabled: boolean;
        lastDispensed: Date | null;
    })[]>;
    findById(id: string): import(".prisma/client").Prisma.Prisma__DoseScheduleClient<({
        medicine: {
            name: string;
            id: string;
            dosage: number;
            unit: string;
            tabletType: string;
            color: string;
            lowStockThreshold: number;
            active: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        medicineId: string;
        quantity: number;
        slotId: number;
        time: string;
        frequency: string;
        enabled: boolean;
        lastDispensed: Date | null;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    create(data: {
        medicineId: string;
        slotId: number;
        time: string;
        quantity?: number;
        frequency?: string;
        enabled?: boolean;
    }): import(".prisma/client").Prisma.Prisma__DoseScheduleClient<{
        medicine: {
            name: string;
            id: string;
            dosage: number;
            unit: string;
            tabletType: string;
            color: string;
            lowStockThreshold: number;
            active: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        medicineId: string;
        quantity: number;
        slotId: number;
        time: string;
        frequency: string;
        enabled: boolean;
        lastDispensed: Date | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, data: Partial<{
        time: string;
        quantity: number;
        frequency: string;
        enabled: boolean;
        lastDispensed: Date;
    }>): import(".prisma/client").Prisma.Prisma__DoseScheduleClient<{
        medicine: {
            name: string;
            id: string;
            dosage: number;
            unit: string;
            tabletType: string;
            color: string;
            lowStockThreshold: number;
            active: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        medicineId: string;
        quantity: number;
        slotId: number;
        time: string;
        frequency: string;
        enabled: boolean;
        lastDispensed: Date | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): import(".prisma/client").Prisma.Prisma__DoseScheduleClient<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        medicineId: string;
        quantity: number;
        slotId: number;
        time: string;
        frequency: string;
        enabled: boolean;
        lastDispensed: Date | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
}
//# sourceMappingURL=ScheduleService.d.ts.map