import { Request, Response, NextFunction } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { adminMiddleware } from "../../middlewares/admin.middleware";
import { ApiError } from "../utils/ApiError";

/**
 * Bridge to Ensis auth: the chatbot / calling admin routes (copied from Moksha Voyage) are signed in the same way as the
 * rest of the Ensis admin — the Ensis access token (Bearer), then admin or superadmin only.
 * req.user is the Ensis user document: req.user.id and req.user.role work as they did in Moksha Voyage.
 */
export interface JwtPayload {
  id: string;
  role: string;
  iat?: number;
  exp?: number;
}

export const protect = (req: Request, res: Response, next: NextFunction): void => {
  void authMiddleware(req as any, res, (err?: unknown) => {
    if (err) return next(err);
    adminMiddleware(req as any, res, next);
  });
};

/** Nothing cached here (Ensis looks the account up on every request) */
export function forgetAccountState(_id: string): void {}

export const authorize = (...roles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const user = (req as any).user as { role?: string } | undefined;
    if (!user) return next(ApiError.unauthorized());
    if (!roles.includes(String(user.role))) return next(ApiError.forbidden("You don't have permission"));
    next();
  };
};
