import { Request, Response, NextFunction } from 'express';
export interface ExtractedMedication {
    name: string;
    dosage: number;
    unit: string;
    tabletType: 'round' | 'oval' | 'capsule';
    color: string;
    periods: Array<'MORNING' | 'AFTERNOON' | 'NIGHT'>;
    mealTiming: 'BEFORE_FOOD' | 'AFTER_FOOD';
    quantityPerDose: number;
    recommendedSlot: number;
    dosesPerDay: number;
    monthlyRequirement: number;
    slotCapacity: number;
    initialFillCount: number;
    estimatedRefills: number;
}
export declare class PrescriptionController {
    analyze(req: Request, res: Response, next: NextFunction): Promise<void>;
    authorize(req: Request, res: Response, next: NextFunction): Promise<Response<any, Record<string, any>> | undefined>;
    private static parseCustomPrescriptionText;
}
//# sourceMappingURL=PrescriptionController.d.ts.map