// @ts-check
import { isProduction } from './validation.js';

export const jsonHeaders = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store'
};

/**
 * Applies strict browser security headers. Analytics/Maps domains are allowlisted
 * only for optional telemetry and map-link upgrades; API keys never reach the client.
 * @param {import('node:http').ServerResponse} res
 */
export function applySecurityHeaders(res) {
  const connectSrc = [
    "'self'",
    'https://generativelanguage.googleapis.com',
    'https://www.googleapis.com',
    'https://www.google-analytics.com',
    'https://region1.google-analytics.com'
  ];
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "base-uri 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "img-src 'self' data: https://www.google-analytics.com",
      "font-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "script-src 'self' https://www.googletagmanager.com",
      `connect-src ${connectSrc.join(' ')}`,
      "worker-src 'self'",
      "manifest-src 'self'",
      'upgrade-insecure-requests'
    ].join('; ')
  );
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  if (isProduction()) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
}

/** @param {import('node:http').IncomingMessage} req */
export function corsAllowed(req) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN;
  const origin = req.headers.origin;
  if (!origin || !allowedOrigin) return true;
  return origin === allowedOrigin;
}

/** @param {import('node:http').IncomingMessage} req @param {import('node:http').ServerResponse} res */
export function setCorsHeaders(req, res) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN;
  if (allowedOrigin && req.headers.origin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

/**
 * Sends JSON with default no-store cache policy unless custom headers override it.
 * @param {import('node:http').ServerResponse} res
 * @param {number} statusCode
 * @param {unknown} payload
 * @param {Record<string, string>} [headers]
 */
export function sendJson(res, statusCode, payload, headers = {}) {
  res.writeHead(statusCode, { ...jsonHeaders, ...headers });
  res.end(JSON.stringify(payload));
}
