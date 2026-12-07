import crypto from 'node:crypto';
import { ensureEnvLoaded } from './env.js';

const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 días

function getSigningSecret() {
  ensureEnvLoaded();
  return process.env.AUTH_SECRET || process.env.ADMIN_PASSWORD || 'dev-fallback-secret-change-me';
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies the master admin password against process.env.ADMIN_PASSWORD.
 */
export function verifyAdminPassword(inputPassword) {
  ensureEnvLoaded();
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    throw new Error('ADMIN_PASSWORD no está configurada en las variables de entorno.');
  }
  return safeEqual(inputPassword || '', expected);
}

/**
 * Creates a stateless HMAC-SHA256 signed token.
 */
export function signToken() {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url');

  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt: payload.exp,
  };
}

/**
 * Validates an HMAC-SHA256 signed token.
 */
export function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return false;
  }
  const [encodedPayload, signature] = token.split('.');
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url');

  if (!safeEqual(signature, expectedSig)) {
    return false;
  }

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) {
      return false;
    }
    return payload.role === 'admin';
  } catch {
    return false;
  }
}

/**
 * Extracts and verifies the Bearer token from the Authorization header.
 */
export function isRequestAuthenticated(req) {
  const authHeader = req.headers?.authorization || req.headers?.Authorization || '';
  if (!authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  return verifyToken(token);
}
