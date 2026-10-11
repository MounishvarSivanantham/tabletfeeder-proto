import { Request, Response, NextFunction } from 'express';
export declare class SimulationController {
    dispense(req: Request, res: Response, next: NextFunction): Promise<void>;
    home(_req: Request, res: Response, next: NextFunction): Promise<void>;
    reset(_req: Request, res: Response, next: NextFunction): Promise<void>;
    emergencyStop(_req: Request, res: Response, next: NextFunction): Promise<void>;
    getAnalytics(_req: Request, res: Response, next: NextFunction): Promise<void>;
}
//# sourceMappingURL=SimulationController.d.ts.map