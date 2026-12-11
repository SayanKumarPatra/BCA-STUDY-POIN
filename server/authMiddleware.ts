import type { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { db } from './db';
import { verifyAdminSessionToken, type AdminRole } from './security';

export interface AuthenticatedRequest extends Request {
  student?: {
    id: string;
    email: string;
    fullName: string;
    mobile: string;
  };
  isAdmin?: boolean;
  adminRole?: AdminRole;
  adminSessionId?: string;
}

/**
 * Returns the configured server-side admin secret key.
 * In production, configure ADMIN_SECRET_KEY in environment variables.
 */
function getConfiguredAdminSecret(): string {
  const envKey = (process.env.ADMIN_SECRET_KEY || '').trim();
  return envKey || '152006';
}

export function isValidAdminKey(key: unknown): boolean {
  if (!key || typeof key !== 'string') return false;
  const candidate = Buffer.from(key.trim(), 'utf8');
  const expected = Buffer.from(getConfiguredAdminSecret(), 'utf8');
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

/**
 * Checks whether a request carries a valid Admin Bearer Session Token
 * or valid server-configured Admin Key.
 */
export function hasValidAdminAuth(req: AuthenticatedRequest): boolean {
  const authHeader = req.headers['authorization'];
  if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    const session = verifyAdminSessionToken(bearerToken);
    if (session) {
      req.isAdmin = true;
      req.adminRole = session.role;
      req.adminSessionId = session.sessionId;
      return true;
    }
    if (isValidAdminKey(bearerToken)) {
      req.isAdmin = true;
      req.adminRole = 'super_admin';
      return true;
    }
  }

  const headerKey = req.headers['x-admin-key'];
  if (typeof headerKey === 'string' && headerKey.trim()) {
    const session = verifyAdminSessionToken(headerKey.trim());
    if (session) {
      req.isAdmin = true;
      req.adminRole = session.role;
      req.adminSessionId = session.sessionId;
      return true;
    }
    if (isValidAdminKey(headerKey)) {
      req.isAdmin = true;
      req.adminRole = 'super_admin';
      return true;
    }
  }

  return false;
}

/**
 * Validates admin session token or configured key with RBAC role attachment.
 */
export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (hasValidAdminAuth(req)) {
    return next();
  }
  return res.status(401).json({
    success: false,
    error: 'UNAUTHORIZED_ADMIN',
    message: 'Valid Administrator session credentials required.',
  });
}

/**
 * Role-Based Access Control middleware for sensitive Admin operations.
 */
export function requireAdminRole(requiredRole: AdminRole) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.isAdmin || !req.adminRole) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED_ADMIN',
        message: 'Administrator authentication required.',
      });
    }
    if (requiredRole === 'super_admin' && req.adminRole !== 'super_admin') {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN_ROLE',
        message: 'Insufficient role permissions for this operation.',
      });
    }
    next();
  };
}

/**
 * Extracts student session or header token
 */
export function extractStudent(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const studentEmail = req.headers['x-student-email'] as string;
  const studentId = req.headers['x-student-id'] as string;

  if (studentEmail || studentId) {
    const student = studentId ? db.getStudent(studentId) : db.getStudentByEmail(studentEmail);
    if (student) {
      req.student = {
        id: student.id,
        email: student.email,
        fullName: student.fullName,
        mobile: student.mobile,
      };
    }
  }

  next();
}

/**
 * Hash a device token securely using SHA-256
 */
export function hashDeviceToken(token: string): string {
  return crypto.createHash('sha256').update(token.trim()).digest('hex');
}
