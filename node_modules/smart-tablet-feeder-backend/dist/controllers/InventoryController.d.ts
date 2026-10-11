import { Request, Response, NextFunction } from 'express';
export declare class InventoryController {
    getAll(_req: Request, res: Response, next: NextFunction): Promise<void>;
    refill(req: Request, res: Response, next: NextFunction): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=InventoryController.d.ts.map