import { NextFunction, Request, Response } from "express";

/**
 * Bridge to Ensis: in Moksha Voyage each chatbot / calling route asked for a role permission ("perm_enquiries_view"…).
 * Ensis has no such permission ids (its permissions are informational; routes are guarded by admin / superadmin),
 * so `protect` (admin or superadmin) is the check and this one lets the request through.
 */
export const requirePermission =
  (..._permissionIds: string[]) =>
  (_req: Request, _res: Response, next: NextFunction): void => {
    next();
  };
