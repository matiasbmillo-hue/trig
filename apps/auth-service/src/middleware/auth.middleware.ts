import { Request, Response, NextFunction } from 'express';

/**
 * Authentication middleware
 * Checks if user is authenticated
 */
export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (!req.session?.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

/**
 * Optional authentication middleware
 * Doesn't require authentication but adds user if available
 */
export function optionalAuthMiddleware(req: Request, res: Response, next: NextFunction): void {
  // User info is attached to req.session.user if available
  next();
}
