import { Request, Response, NextFunction } from 'express';
import { User } from '../../types';
export interface AuthenticatedRequest extends Request {
    user?: User;
}
export declare const authenticateToken: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const requireRole: (roles: string[]) => (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
export declare const requireAdmin: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
export declare const requireProgrammer: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
export declare const requireOperator: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
export declare const requireInventoryClerk: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
export declare const requireAuditor: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.d.ts.map