import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Request, Response, NextFunction } from 'express';
import { db } from './db';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE_PATH = path.join(DATA_DIR, 'bca_database.json');
const SECURITY_STATE_PATH = path.join(DATA_DIR, 'admin_security.json');
export const BACKUPS_DIR = path.join(DATA_DIR, 'backups');

export type AdminRole = 'super_admin' | 'moderator';

export interface AdminSessionRecord {
  sessionId: string;
  role: AdminRole;
  createdAt: string;
  expiresAt: number;
  lastSeenAt: string;
  ip: string;
  userAgent: string;
  mfaVerified: boolean;
}

export interface SecurityAlert {
  id: string;
  severity: 'high' | 'medium' | 'low';
  category: string;
  message: string;
  ip: string;
  timestamp: string;
}

interface PersistedSecurityState {
  mfaEnabled: boolean;
  mfaSecretBase32: string | null;
  mfaEnabledAt: string | null;
  alerts: SecurityAlert[];
}

// Per-process signing secret (read from env or cryptographically random fallback)
const SESSION_SIGNING_SECRET =
  (process.env.SESSION_SIGNING_SECRET || '').trim() ||
  crypto.randomBytes(32).toString('hex');

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

// =========================================================================
// 1. PERSISTED SECURITY STATE (MFA + SECURITY INCIDENT ALERTS)
// =========================================================================

function loadSecurityState(): PersistedSecurityState {
  try {
    if (fs.existsSync(SECURITY_STATE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(SECURITY_STATE_PATH, 'utf8'));
      return {
        mfaEnabled: Boolean(parsed.mfaEnabled && parsed.mfaSecretBase32),
        mfaSecretBase32: typeof parsed.mfaSecretBase32 === 'string' ? parsed.mfaSecretBase32 : null,
        mfaEnabledAt: typeof parsed.mfaEnabledAt === 'string' ? parsed.mfaEnabledAt : null,
        alerts: Array.isArray(parsed.alerts) ? parsed.alerts.slice(0, 100) : [],
      };
    }
  } catch (err) {
    console.warn('[Security] Failed reading admin_security.json, using safe defaults:', err);
  }
  const envTotp = (process.env.ADMIN_TOTP_SECRET || '').trim().toUpperCase();
  return {
    mfaEnabled: Boolean(envTotp),
    mfaSecretBase32: envTotp || null,
    mfaEnabledAt: envTotp ? new Date().toISOString() : null,
    alerts: [],
  };
}

let securityState: PersistedSecurityState = loadSecurityState();

function persistSecurityState() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(SECURITY_STATE_PATH, JSON.stringify(securityState, null, 2), 'utf8');
  } catch (err) {
    console.warn('[Security] Could not persist admin_security.json:', err);
  }
}

export function getClientIp(req: Request): string {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || '127.0.0.1';
}

export function recordSecurityAlert(input: {
  severity: 'high' | 'medium' | 'low';
  category: string;
  message: string;
  ip: string;
}) {
  const alert: SecurityAlert = {
    id: `sec_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    severity: input.severity,
    category: input.category,
    message: input.message,
    ip: input.ip,
    timestamp: new Date().toISOString(),
  };
  securityState.alerts.unshift(alert);
  if (securityState.alerts.length > 100) {
    securityState.alerts = securityState.alerts.slice(0, 100);
  }
  persistSecurityState();

  // Mirror high/medium alerts into Admin Audit Logs
  try {
    db.logAdminAction({
      adminId: 'security-monitor',
      action: `SECURITY_${input.category}`,
      details: `[${input.severity.toUpperCase()}] ${input.message} (IP: ${input.ip})`,
    });
  } catch {
    // Non-fatal
  }
}

export function getSecurityAlerts(): SecurityAlert[] {
  return securityState.alerts;
}

// =========================================================================
// 2. TOTP MULTI-FACTOR AUTHENTICATION (RFC 6238 — PURE NODE CRYPTO)
// =========================================================================

export function generateBase32Secret(byteLength = 20): string {
  const bytes = crypto.randomBytes(byteLength);
  let bits = '';
  for (const b of bytes) {
    bits += b.toString(2).padStart(8, '0');
  }
  let output = '';
  for (let i = 0; i + 5 <= bits.length; i += 5) {
    const idx = parseInt(bits.slice(i, i + 5), 2);
    output += BASE32_ALPHABET[idx];
  }
  return output;
}

function decodeBase32(input: string): Buffer {
  const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = '';
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) continue;
    bits += idx.toString(2).padStart(5, '0');
  }
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2));
  }
  return Buffer.from(bytes);
}

export function generateTotpCode(secretBase32: string, stepOffset = 0, nowMs = Date.now()): string {
  const key = decodeBase32(secretBase32);
  const counter = Math.floor(nowMs / 1000 / 30) + stepOffset;
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeUInt32BE(Math.floor(counter / 0x100000000), 0);
  counterBuf.writeUInt32BE(counter >>> 0, 4);

  const hmac = crypto.createHmac('sha1', key).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(binary % 1_000_000).padStart(6, '0');
}

export function verifyTotpCode(secretBase32: string, candidateCode: string, nowMs = Date.now()): boolean {
  const clean = String(candidateCode || '').replace(/\s+/g, '');
  if (!/^\d{6}$/.test(clean)) return false;
  const candidateBuf = Buffer.from(clean, 'utf8');

  // Allow ±1 time step (30s clock drift tolerance)
  for (const offset of [-1, 0, 1]) {
    const expected = Buffer.from(generateTotpCode(secretBase32, offset, nowMs), 'utf8');
    if (candidateBuf.length === expected.length && crypto.timingSafeEqual(candidateBuf, expected)) {
      return true;
    }
  }
  return false;
}

let pendingMfaSetupSecret: string | null = null;

export function isAdminMfaEnabled(): boolean {
  const envSecret = (process.env.ADMIN_TOTP_SECRET || '').trim();
  if (envSecret) return true;
  return Boolean(securityState.mfaEnabled && securityState.mfaSecretBase32);
}

export function getActiveMfaSecret(): string | null {
  const envSecret = (process.env.ADMIN_TOTP_SECRET || '').trim();
  if (envSecret) return envSecret;
  return securityState.mfaEnabled ? securityState.mfaSecretBase32 : null;
}

export function beginMfaSetup() {
  pendingMfaSetupSecret = generateBase32Secret(20);
  const issuer = encodeURIComponent('BCA Study Point Admin');
  const account = encodeURIComponent('admin@bcastudypoint.com');
  const otpauthUrl = `otpauth://totp/${issuer}:${account}?secret=${pendingMfaSetupSecret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
  return {
    secret: pendingMfaSetupSecret,
    otpauthUrl,
  };
}

export function confirmEnableMfa(code: string): { success: boolean; error?: string } {
  if (!pendingMfaSetupSecret) {
    return { success: false, error: 'Please generate an MFA setup key first.' };
  }
  if (!verifyTotpCode(pendingMfaSetupSecret, code)) {
    return { success: false, error: 'Invalid 6-digit authenticator code. Please check your device clock and try again.' };
  }
  securityState.mfaEnabled = true;
  securityState.mfaSecretBase32 = pendingMfaSetupSecret;
  securityState.mfaEnabledAt = new Date().toISOString();
  pendingMfaSetupSecret = null;
  persistSecurityState();
  return { success: true };
}

export function disableMfa(): { success: boolean; error?: string } {
  if ((process.env.ADMIN_TOTP_SECRET || '').trim()) {
    return { success: false, error: 'MFA is enforced by server environment variable ADMIN_TOTP_SECRET.' };
  }
  securityState.mfaEnabled = false;
  securityState.mfaSecretBase32 = null;
  securityState.mfaEnabledAt = null;
  pendingMfaSetupSecret = null;
  persistSecurityState();
  return { success: true };
}

export function getMfaStatus() {
  return {
    enabled: isAdminMfaEnabled(),
    enforcedByEnv: Boolean((process.env.ADMIN_TOTP_SECRET || '').trim()),
    enabledAt: securityState.mfaEnabledAt,
  };
}

// =========================================================================
// 3. SIGNED HMAC-SHA256 ADMIN & STUDENT SESSION TOKENS (RBAC)
// =========================================================================

const adminSessions = new Map<string, AdminSessionRecord>();
const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payloadB64)
    .digest('base64url');
}

export function createAdminSession(input: {
  role: AdminRole;
  ip: string;
  userAgent: string;
  mfaVerified: boolean;
}): { token: string; session: AdminSessionRecord } {
  const sessionId = `adm_${Date.now()}_${crypto.randomBytes(12).toString('hex')}`;
  const now = Date.now();
  const session: AdminSessionRecord = {
    sessionId,
    role: input.role,
    createdAt: new Date(now).toISOString(),
    expiresAt: now + ADMIN_SESSION_TTL_MS,
    lastSeenAt: new Date(now).toISOString(),
    ip: input.ip,
    userAgent: (input.userAgent || 'Browser').slice(0, 140),
    mfaVerified: input.mfaVerified,
  };
  adminSessions.set(sessionId, session);

  const payload = Buffer.from(
    JSON.stringify({ sid: sessionId, role: session.role, exp: session.expiresAt }),
    'utf8'
  ).toString('base64url');
  const sig = signPayload(payload);

  return { token: `${payload}.${sig}`, session };
}

export function verifyAdminSessionToken(token: string): AdminSessionRecord | null {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.trim().split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, providedSig] = parts;
  const expectedSig = signPayload(payloadB64);

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!parsed?.sid || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      if (parsed?.sid) adminSessions.delete(parsed.sid);
      return null;
    }
    const active = adminSessions.get(parsed.sid);
    if (!active || Date.now() > active.expiresAt) {
      adminSessions.delete(parsed.sid);
      return null;
    }
    active.lastSeenAt = new Date().toISOString();
    return active;
  } catch {
    return null;
  }
}

export function revokeAdminSession(sessionId: string) {
  adminSessions.delete(sessionId);
}

export function revokeOtherAdminSessions(keepSessionId?: string): number {
  let revoked = 0;
  for (const [sid] of adminSessions.entries()) {
    if (sid !== keepSessionId) {
      adminSessions.delete(sid);
      revoked += 1;
    }
  }
  return revoked;
}

export function listActiveAdminSessions(currentSessionId?: string) {
  const now = Date.now();
  const list: Array<AdminSessionRecord & { isCurrent: boolean }> = [];
  for (const [sid, session] of adminSessions.entries()) {
    if (now > session.expiresAt) {
      adminSessions.delete(sid);
      continue;
    }
    list.push({ ...session, isCurrent: sid === currentSessionId });
  }
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// =========================================================================
// 4. BRUTE-FORCE PROTECTION & TIERED API RATE LIMITING
// =========================================================================

interface FailedAttemptTracker {
  count: number;
  firstAttemptAt: number;
  lockedUntil: number;
}

const adminLoginFailures = new Map<string, FailedAttemptTracker>();
const ADMIN_MAX_FAILED_ATTEMPTS = 5;
const ADMIN_WINDOW_MS = 15 * 60 * 1000;
const ADMIN_LOCKOUT_MS = 15 * 60 * 1000;

export function checkAdminLoginLockout(ip: string): { locked: boolean; retryAfterSec: number } {
  const rec = adminLoginFailures.get(ip);
  if (!rec) return { locked: false, retryAfterSec: 0 };
  const now = Date.now();
  if (rec.lockedUntil > now) {
    return { locked: true, retryAfterSec: Math.ceil((rec.lockedUntil - now) / 1000) };
  }
  if (now - rec.firstAttemptAt > ADMIN_WINDOW_MS) {
    adminLoginFailures.delete(ip);
  }
  return { locked: false, retryAfterSec: 0 };
}

export function recordAdminLoginFailure(ip: string, reason: string): { locked: boolean; attemptsRemaining: number; retryAfterSec: number } {
  const now = Date.now();
  let rec = adminLoginFailures.get(ip);
  if (!rec || now - rec.firstAttemptAt > ADMIN_WINDOW_MS) {
    rec = { count: 0, firstAttemptAt: now, lockedUntil: 0 };
  }
  rec.count += 1;

  if (rec.count >= ADMIN_MAX_FAILED_ATTEMPTS) {
    rec.lockedUntil = now + ADMIN_LOCKOUT_MS;
    adminLoginFailures.set(ip, rec);
    recordSecurityAlert({
      severity: 'high',
      category: 'BRUTE_FORCE_LOCKOUT',
      message: `Admin login IP temporarily locked for 15 min after ${rec.count} failed attempts (${reason}).`,
      ip,
    });
    return {
      locked: true,
      attemptsRemaining: 0,
      retryAfterSec: Math.ceil(ADMIN_LOCKOUT_MS / 1000),
    };
  }

  adminLoginFailures.set(ip, rec);
  recordSecurityAlert({
    severity: 'medium',
    category: 'ADMIN_LOGIN_FAILED',
    message: `Failed admin authentication attempt #${rec.count} (${reason}).`,
    ip,
  });
  return {
    locked: false,
    attemptsRemaining: Math.max(0, ADMIN_MAX_FAILED_ATTEMPTS - rec.count),
    retryAfterSec: 0,
  };
}

export function clearAdminLoginFailures(ip: string) {
  adminLoginFailures.delete(ip);
}

export function getBlockedIpCount(): number {
  const now = Date.now();
  let count = 0;
  for (const [, rec] of adminLoginFailures.entries()) {
    if (rec.lockedUntil > now) count += 1;
  }
  return count;
}

export function createRateLimiter(options: {
  name: string;
  windowMs: number;
  maxRequests: number;
  message?: string;
}) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const ip = getClientIp(req);
    const now = Date.now();
    let entry = hits.get(ip);

    if (!entry || now > entry.resetAt) {
      entry = { count: 0, resetAt: now + options.windowMs };
    }
    entry.count += 1;
    hits.set(ip, entry);

    const remaining = Math.max(0, options.maxRequests - entry.count);
    res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (entry.count > options.maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      if (entry.count === options.maxRequests + 1) {
        recordSecurityAlert({
          severity: 'medium',
          category: 'RATE_LIMIT_TRIGGERED',
          message: `Rate limit "${options.name}" exceeded on ${req.method} ${req.path}.`,
          ip,
        });
      }
      return res.status(429).json({
        success: false,
        error: 'RATE_LIMITED',
        retryAfterSec,
        message:
          options.message ||
          `অতিরিক্ত রিকোয়েস্ট পাঠানো হয়েছে। অনুগ্রহ করে ${retryAfterSec} সেকেন্ড পর আবার চেষ্টা করুন।`,
      });
    }

    // Periodic map cleanup to avoid unbounded memory growth
    if (hits.size > 2000) {
      for (const [k, v] of hits.entries()) {
        if (now > v.resetAt) hits.delete(k);
      }
    }

    next();
  };
}

// =========================================================================
// 5. CSRF ORIGIN VERIFICATION & PROTOTYPE/INJECTION SANITIZATION
// =========================================================================

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeObjectInPlace(obj: any, depth = 0): boolean {
  if (!obj || typeof obj !== 'object' || depth > 12) return true;
  if (Array.isArray(obj)) {
    for (const item of obj) {
      if (!sanitizeObjectInPlace(item, depth + 1)) return false;
    }
    return true;
  }
  for (const key of Object.keys(obj)) {
    if (DANGEROUS_KEYS.has(key)) {
      delete obj[key];
      continue;
    }
    // Block MongoDB/NoSQL operator injection keys (e.g., $gt, $ne, $where)
    if (key.startsWith('$')) {
      return false;
    }
    if (!sanitizeObjectInPlace(obj[key], depth + 1)) {
      return false;
    }
  }
  return true;
}

export function inputSanitizerMiddleware(req: Request, res: Response, next: NextFunction) {
  if (req.body && typeof req.body === 'object') {
    if (!sanitizeObjectInPlace(req.body)) {
      recordSecurityAlert({
        severity: 'high',
        category: 'MALICIOUS_PAYLOAD_BLOCKED',
        message: `Blocked suspicious operator payload on ${req.method} ${req.path}.`,
        ip: getClientIp(req),
      });
      return res.status(400).json({
        success: false,
        error: 'INVALID_PAYLOAD',
        message: 'Request contains disallowed operator keys.',
      });
    }
  }
  if (req.query && typeof req.query === 'object') {
    if (!sanitizeObjectInPlace(req.query)) {
      return res.status(400).json({
        success: false,
        error: 'INVALID_QUERY',
        message: 'Query contains disallowed operator parameters.',
      });
    }
  }
  next();
}

export function csrfOriginGuard(req: Request, res: Response, next: NextFunction) {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return next();
  }
  const origin = req.headers.origin;
  if (!origin) {
    // Non-browser / same-origin direct API calls without Origin header
    return next();
  }
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const expectedHosts = new Set<string>();
    const forwardedHost = (req.headers['x-forwarded-host'] as string) || '';
    const hostHeader = (req.headers.host as string) || '';
    if (forwardedHost) expectedHosts.add(forwardedHost.split(',')[0].trim().toLowerCase());
    if (hostHeader) expectedHosts.add(hostHeader.trim().toLowerCase());
    if (process.env.APP_URL) {
      try {
        expectedHosts.add(new URL(process.env.APP_URL).host.toLowerCase());
      } catch {
        // Ignore malformed APP_URL
      }
    }

    if (expectedHosts.size > 0 && !expectedHosts.has(originHost)) {
      recordSecurityAlert({
        severity: 'high',
        category: 'CSRF_ORIGIN_BLOCKED',
        message: `Blocked cross-origin mutation from "${origin}" to ${req.method} ${req.path}.`,
        ip: getClientIp(req),
      });
      return res.status(403).json({
        success: false,
        error: 'CSRF_ORIGIN_MISMATCH',
        message: 'Cross-site request blocked for security.',
      });
    }
  } catch {
    return res.status(403).json({
      success: false,
      error: 'CSRF_INVALID_ORIGIN',
      message: 'Invalid request origin.',
    });
  }
  next();
}

// =========================================================================
// 6. MAGIC-BYTE FILE SIGNATURE VALIDATORS (PDF & RASTER IMAGES)
// =========================================================================

export function isValidPdfFileOnDisk(filePath: string): boolean {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(5);
    const bytesRead = fs.readSync(fd, buf, 0, 5, 0);
    fs.closeSync(fd);
    return bytesRead === 5 && buf.toString('ascii') === '%PDF-';
  } catch {
    return false;
  }
}

export function isValidRasterImageOnDisk(filePath: string): boolean {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buf, 0, 12, 0);
    fs.closeSync(fd);
    if (bytesRead < 4) return false;

    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      bytesRead >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    ) {
      return true;
    }
    // JPEG: FF D8 FF
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
      return true;
    }
    // GIF: GIF87a or GIF89a
    if (buf.subarray(0, 3).toString('ascii') === 'GIF') {
      return true;
    }
    // WEBP: RIFF....WEBP
    if (
      bytesRead >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

// =========================================================================
// 7. AUTOMATED READ-ONLY DATABASE BACKUP SNAPSHOTS (ZERO MUTATION)
// =========================================================================

export interface BackupSnapshotInfo {
  filename: string;
  sizeBytes: number;
  createdAt: string;
}

const MAX_RETAINED_BACKUPS = 14;
let backupIntervalHandle: ReturnType<typeof setInterval> | null = null;

export function createDatabaseBackupSnapshot(reason = 'scheduled'): BackupSnapshotInfo | null {
  try {
    if (!fs.existsSync(DB_FILE_PATH)) return null;
    if (!fs.existsSync(BACKUPS_DIR)) {
      fs.mkdirSync(BACKUPS_DIR, { recursive: true });
    }
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const safeReason = reason.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'auto';
    const filename = `bca_backup_${stamp}_${safeReason}.json`;
    const targetPath = path.join(BACKUPS_DIR, filename);

    fs.copyFileSync(DB_FILE_PATH, targetPath);
    const stat = fs.statSync(targetPath);

    // Prune older snapshots beyond retention cap (never touches live DB)
    const files = fs
      .readdirSync(BACKUPS_DIR)
      .filter((f) => f.startsWith('bca_backup_') && f.endsWith('.json'))
      .sort()
      .reverse();
    for (const stale of files.slice(MAX_RETAINED_BACKUPS)) {
      try {
        fs.unlinkSync(path.join(BACKUPS_DIR, stale));
      } catch {
        // Ignore
      }
    }

    return {
      filename,
      sizeBytes: stat.size,
      createdAt: stat.mtime.toISOString(),
    };
  } catch (err) {
    console.warn('[Backup] Snapshot creation failed:', err);
    return null;
  }
}

export function listDatabaseBackups(): BackupSnapshotInfo[] {
  try {
    if (!fs.existsSync(BACKUPS_DIR)) return [];
    return fs
      .readdirSync(BACKUPS_DIR)
      .filter((f) => f.startsWith('bca_backup_') && f.endsWith('.json'))
      .map((filename) => {
        const full = path.join(BACKUPS_DIR, filename);
        const stat = fs.statSync(full);
        return {
          filename,
          sizeBytes: stat.size,
          createdAt: stat.mtime.toISOString(),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

export function resolveSafeBackupPath(filename: string): string | null {
  const safeBase = path.basename(String(filename || ''));
  if (!/^bca_backup_[a-zA-Z0-9._-]+\.json$/.test(safeBase)) return null;
  const resolvedDir = path.resolve(BACKUPS_DIR);
  const resolved = path.resolve(resolvedDir, safeBase);
  if (!resolved.startsWith(resolvedDir + path.sep)) return null;
  return resolved;
}

export function startAutomatedBackupScheduler() {
  if (backupIntervalHandle) return;
  // Take a safe read-only boot backup snapshot if none exists within the last 6 hours
  const existing = listDatabaseBackups();
  const latestMs = existing[0] ? Date.parse(existing[0].createdAt) : 0;
  if (!latestMs || Date.now() - latestMs > 6 * 60 * 60 * 1000) {
    createDatabaseBackupSnapshot('boot');
  }
  backupIntervalHandle = setInterval(() => {
    createDatabaseBackupSnapshot('auto6h');
  }, 6 * 60 * 60 * 1000);
}
