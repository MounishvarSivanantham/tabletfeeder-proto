export declare class MedicineService {
    findAll(): import(".prisma/client").Prisma.PrismaPromise<{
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
    }[]>;
    findById(id: string): import(".prisma/client").Prisma.Prisma__MedicineClient<{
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
        dosage: number;
        unit: string;
        tabletType: string;
        color: string;
        lowStockThreshold: number;
        active: boolean;
        createdAt: Date;
        updatedAt: Date;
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
        dosage: number;
        unit: string;
        tabletType: string;
        color: string;
        lowStockThreshold: number;
        active: boolean;
        createdAt: Date;
        updatedAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): import(".prisma/client").Prisma.Prisma__MedicineClient<{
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
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
}
//# sourceMappingURL=MedicineService.d.ts.map