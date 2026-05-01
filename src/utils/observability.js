// @ts-check

import { APP_VERSION } from '../version.js';

const startedAt = Date.now();
const metrics = {
  requests: 0,
  errors: 0,
  apiCalls: new Map(),
  durations: []
};

/** @param {Record<string, unknown>} data */
function redact(data = {}) {
  const output = { ...data };
  for (const key of Object.keys(output)) {
    if (/key|token|secret|authorization|message|question/i.test(key)) output[key] = '[redacted]';
  }
  return output;
}

/**
 * Emits structured JSON logs without external dependencies.
 * @param {'debug'|'info'|'warn'|'error'} level
 * @param {string} message
 * @param {Record<string, unknown>} [data]
 */
export function log(level, message, data = {}) {
  if (level === 'debug' && process.env.LOG_LEVEL !== 'debug') return;
  const entry = { level, message, time: new Date().toISOString(), service: 'ballotguide', ...redact(data) };
  const line = JSON.stringify(entry);
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

export const logger = {
  debug: /** @param {string} msg @param {Record<string, unknown>} [data] */ (msg, data) => log('debug', msg, data),
  info: /** @param {string} msg @param {Record<string, unknown>} [data] */ (msg, data) => log('info', msg, data),
  warn: /** @param {string} msg @param {Record<string, unknown>} [data] */ (msg, data) => log('warn', msg, data),
  error: /** @param {string} msg @param {Record<string, unknown>} [data] */ (msg, data) => log('error', msg, data)
};

/** @param {string} route @param {number} status @param {number} durationMs */
export function observeApi(route, status, durationMs) {
  metrics.requests += 1;
  if (status >= 500) metrics.errors += 1;
  const current = metrics.apiCalls.get(route) || { count: 0, errors: 0, totalMs: 0 };
  current.count += 1;
  current.totalMs += durationMs;
  if (status >= 400) current.errors += 1;
  metrics.apiCalls.set(route, current);
  metrics.durations.push(durationMs);
  if (metrics.durations.length > 500) metrics.durations.shift();
}

function p95() {
  if (!metrics.durations.length) return 0;
  const sorted = [...metrics.durations].sort((a, b) => a - b);
  return Math.round(sorted[Math.floor((sorted.length - 1) * 0.95)] || sorted.at(-1) || 0);
}

export function getMetricsSnapshot() {
  const routes = {};
  for (const [route, values] of metrics.apiCalls.entries()) {
    routes[route] = {
      count: values.count,
      errors: values.errors,
      averageMs: values.count ? Math.round(values.totalMs / values.count) : 0
    };
  }
  return {
    uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    requests: metrics.requests,
    errors: metrics.errors,
    p95Ms: p95(),
    routes,
    sentryConfigured: Boolean(process.env.SENTRY_DSN)
  };
}

/** @template T @param {() => Promise<T>} task @returns {Promise<{value: T, durationMs: number}>} */
export async function measure(task) {
  const start = performance.now();
  const value = await task();
  return { value, durationMs: Math.round(performance.now() - start) };
}

/**
 * Reads public runtime configuration. Server-only secrets are never returned.
 */
export function publicRuntimeConfig() {
  const gaId =
    process.env.PUBLIC_GA_MEASUREMENT_ID || process.env.GOOGLE_ANALYTICS_ID || process.env.GA_MEASUREMENT_ID || '';
  const validGaId = /^G-[A-Z0-9]+$/i.test(gaId) ? gaId : '';
  return {
    appVersion: APP_VERSION,
    analyticsMeasurementId: validGaId,
    privacy: { analyticsStoresQuestions: false, analyticsAnonymized: true },
    analytics: { enabled: Boolean(validGaId), measurementId: validGaId },
    googleMaps: { enabled: true, publicApiKey: process.env.PUBLIC_GOOGLE_MAPS_API_KEY || '' },
    googleServices: {
      gemini: true,
      civicInformation: true,
      sheets: true,
      drive: true,
      analytics: true,
      maps: true,
      mapsLinks: true,
      calendarLinks: true,
      mapsPlatform: Boolean(process.env.PUBLIC_GOOGLE_MAPS_API_KEY),
      firebase: Boolean(process.env.FIREBASE_PROJECT_ID)
    }
  };
}
