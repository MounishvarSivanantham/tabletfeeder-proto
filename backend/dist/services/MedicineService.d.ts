export declare class MedicineService {
    findAll(): import(".prisma/client").Prisma.PrismaPromise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        prescriptionId: string | null;
        dosage: number;
        unit: string;
        tabletType: string;
        color: string;
        lowStockThreshold: number;
        active: boolean;
    }[]>;
    findById(id: string): import(".prisma/client").Prisma.Prisma__MedicineClient<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        prescriptionId: string | null;
        dosage: number;
        unit: string;
        tabletType: string;
        color: string;
        lowStockThreshold: number;
        active: boolean;
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    create(data: {
        name: string;
        dosage: number;
        unit?: string;
        tabletType?: string;
        color?: string;
        lowStockThreshold?: number;
        active?: boolean;
    }): import(".prisma/client").Prisma.Prisma__MedicineClient<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        prescriptionId: string | null;
        dosage: number;
        unit: string;
        tabletType: string;
        color: string;
        lowStockThreshold: number;
        active: boolean;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, data: Partial<{
        name: string;
        dosage: number;
        unit: string;
        tabletType: string;
        color: string;
        lowStockThreshold: number;
        active: boolean;
    }>): import(".prisma/client").Prisma.Prisma__MedicineClient<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        prescriptionId: string | null;
        dosage: number;
        unit: string;
        tabletType: string;
        color: string;
        lowStockThreshold: number;
        active: boolean;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): import(".prisma/client").Prisma.Prisma__MedicineClient<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        prescriptionId: string | null;
        dosage: number;
        unit: string;
        tabletType: string;
        color: string;
        lowStockThreshold: number;
        active: boolean;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
}
//# sourceMappingURL=MedicineService.d.ts.map