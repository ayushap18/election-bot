// @ts-check
import { createHash } from 'node:crypto';
import { createServer as createHttpServer } from 'node:http';
import { promises as fs } from 'node:fs';
import { extname, isAbsolute, join, normalize, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { answerElectionQuestion, publicKnowledgeSnapshot } from './core/assistant.js';
import { loadEnvFile, getPort } from './config.js';
import { fetchVoterInfo, listCivicElections } from './services/civic.js';
import { buildDefaultCalendarLinks } from './services/calendar.js';
import { getSheetData } from './services/googleSheets.js';
import { listResearchFiles } from './services/googleDrive.js';
import { getDriveResearchConfig } from './services/drive.js';
import { openApiSpec } from './data/openapi.js';
import { applySecurityHeaders, corsAllowed, sendJson, setCorsHeaders } from './utils/security.js';
import { createRateLimiter } from './utils/rateLimit.js';
import { validateAssistantInput, validateCivicInput } from './utils/validation.js';
import { appCache, cacheStats, getCache, setCache } from './utils/cache.js';
import { getMetricsSnapshot, logger, measure, observeApi, publicRuntimeConfig } from './utils/observability.js';
import { googleServiceFlags, publicGoogleServiceStatus } from './services/googleRegistry.js';
import {
  BIGQUERY_EVENT_SCHEMA,
  exportMetricsToBigQuery,
  getCloudFunctionsSpec,
  getFirebaseClientConfig,
  googleCloudReadiness,
  persistGoogleAuditSnapshot
} from './services/googleCloud.js';
import { getGoogleSdkRuntimeStatus } from './services/googleSdk.js';
import { runFinalMultiAgentAudit } from './agents/reviewAgents.js';
import { APP_VERSION } from './version.js';

loadEnvFile();

const __filename = fileURLToPath(import.meta.url);
const __dirname = resolve(__filename, '..');
const PUBLIC_DIR = resolve(__dirname, '../public');
const MAX_BODY_BYTES = 100 * 1024;
const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.webmanifest', 'application/manifest+json; charset=utf-8'],
  ['.svg', 'image/svg+xml; charset=utf-8'],
  ['.png', 'image/png'],
  ['.ico', 'image/x-icon'],
  ['.yaml', 'application/yaml; charset=utf-8'],
  ['.yml', 'application/yaml; charset=utf-8'],
  ['.txt', 'text/plain; charset=utf-8']
]);

/** @param {import('node:http').IncomingMessage} req */
function readBody(req) {
  return new Promise((resolveBody, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request body too large.'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) return resolveBody({});
      try {
        resolveBody(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(Object.assign(new Error('Invalid JSON body.'), { statusCode: 400 }));
      }
    });
    req.on('error', reject);
  });
}

/** @param {string} urlPath */
function safeStaticPath(urlPath) {
  let decoded = '/';
  try {
    decoded = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    return null;
  }
  const aliases = new Map([
    ['/', '/index.html'],
    ['/docs', '/docs.html'],
    ['/openapi.yaml', '/openapi.yaml']
  ]);
  const requested = aliases.get(decoded) || decoded;
  const fullPath = normalize(join(PUBLIC_DIR, requested));
  const relativePath = relative(PUBLIC_DIR, fullPath);
  if (relativePath.startsWith('..') || isAbsolute(relativePath)) return null;
  return fullPath;
}

/** @param {Buffer|string} body */
function makeEtag(body) {
  return `"${createHash('sha256').update(body).digest('base64url').slice(0, 16)}"`;
}

/** @param {string} fullPath @param {string} extension */
function staticCacheControl(fullPath, extension) {
  if (fullPath.endsWith('service-worker.js') || extension === '.html') return 'no-cache';
  if (extension === '.svg' || extension === '.png') return 'public, max-age=604800, immutable';
  return 'public, max-age=3600, stale-while-revalidate=86400';
}

/** @param {import('node:http').IncomingMessage} req @param {import('node:http').ServerResponse} res */
async function serveStatic(req, res) {
  const fullPath = safeStaticPath(req.url || '/');
  if (!fullPath) return sendJson(res, 403, { error: 'Forbidden.' });

  try {
    const stat = await fs.stat(fullPath);
    if (!stat.isFile()) return sendJson(res, 404, { error: 'Not found.' });
    const extension = extname(fullPath);
    const contentType = contentTypes.get(extension) || 'application/octet-stream';
    const body = await fs.readFile(fullPath);
    const etag = makeEtag(body);
    const headers = {
      'content-type': contentType,
      etag,
      'cache-control': staticCacheControl(fullPath, extension),
      ...(fullPath.endsWith('service-worker.js') ? { 'service-worker-allowed': '/' } : {})
    };
    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, headers);
      res.end();
      return;
    }
    res.writeHead(200, headers);
    res.end(body);
  } catch {
    sendJson(res, 404, { error: 'Not found.' });
  }
}

/** @param {import('node:http').IncomingMessage} req */
function routeKey(req) {
  const url = new URL(req.url || '/', 'http://localhost');
  return { method: req.method || 'GET', pathname: url.pathname, searchParams: url.searchParams };
}

/**
 * Sends cacheable JSON with ETag.
 * @param {import('node:http').IncomingMessage} req
 * @param {import('node:http').ServerResponse} res
 * @param {unknown} payload
 * @param {number} ttlSeconds
 */
function sendCacheableJson(req, res, payload, ttlSeconds) {
  const body = JSON.stringify(payload);
  const etag = makeEtag(body);
  const headers = {
    'content-type': 'application/json; charset=utf-8',
    etag,
    'cache-control': `public, max-age=${ttlSeconds}, stale-while-revalidate=${Math.max(ttlSeconds, 300)}`
  };
  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, headers);
    res.end();
    return;
  }
  res.writeHead(200, headers);
  res.end(body);
}

function clientConfig() {
  return {
    ...publicRuntimeConfig(),
    appVersion: APP_VERSION,
    googleServices: googleServiceFlags(),
    googleServiceRegistry: publicGoogleServiceStatus(),
    firebase: getFirebaseClientConfig(),
    drive: getDriveResearchConfig()
  };
}

/** @param {import('node:http').IncomingMessage} req */
function adminExportAllowed(req) {
  const expected = process.env.ADMIN_EXPORT_TOKEN || '';
  if (!expected) return false;
  return req.headers['x-admin-token'] === expected;
}

/** @param {{rateLimiter?: (req: import('node:http').IncomingMessage) => {ok: boolean, retryAfter?: number, remaining?: number}}} [options] */
export function createServer({ rateLimiter = createRateLimiter() } = {}) {
  return createHttpServer(async (req, res) => {
    const started = Date.now();
    applySecurityHeaders(res);
    setCorsHeaders(req, res);

    if (!corsAllowed(req)) return sendJson(res, 403, { error: 'Origin is not allowed.' });
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const { method, pathname, searchParams } = routeKey(req);

    try {
      if (pathname.startsWith('/api/')) {
        const rate = rateLimiter(req);
        if (!rate.ok) {
          res.setHeader('Retry-After', String(rate.retryAfter));
          return sendJson(res, 429, { error: 'Too many requests. Please try again shortly.' });
        }
      }

      if (method === 'GET' && pathname === '/api/health') {
        const payload = {
          ok: true,
          name: 'election-process-assistant',
          version: APP_VERSION,
          googleServices: clientConfig().googleServices,
          googleServiceRegistry: publicGoogleServiceStatus(),
          cache: cacheStats()
        };
        return sendCacheableJson(req, res, payload, 60);
      }

      if (method === 'GET' && (pathname === '/api/client-config' || pathname === '/api/config')) {
        return sendCacheableJson(req, res, clientConfig(), 300);
      }

      if (method === 'GET' && (pathname === '/api/cache-stats' || pathname === '/api/metrics')) {
        return sendJson(res, 200, { ...getMetricsSnapshot(), cache: cacheStats(), ...appCache.stats() });
      }

      if (method === 'GET' && pathname === '/api/google/status') {
        return sendCacheableJson(req, res, publicGoogleServiceStatus(), 300);
      }

      if (method === 'GET' && pathname === '/api/google/sdk-status') {
        return sendJson(res, 200, await getGoogleSdkRuntimeStatus());
      }

      if (method === 'GET' && pathname === '/api/google/firebase-config') {
        return sendCacheableJson(req, res, getFirebaseClientConfig(), 300);
      }

      if (method === 'GET' && pathname === '/api/google/bigquery/schema') {
        return sendCacheableJson(
          req,
          res,
          {
            schema: BIGQUERY_EVENT_SCHEMA,
            privacy: 'Aggregate metrics only; raw questions, addresses, and political preferences are excluded.'
          },
          3600
        );
      }

      if (method === 'POST' && pathname === '/api/google/bigquery/export') {
        const body = await readBody(req);
        const wantsLiveExport = Boolean(
          process.env.GOOGLE_CLOUD_PROJECT &&
          process.env.BIGQUERY_DATASET &&
          process.env.BIGQUERY_TABLE &&
          process.env.GOOGLE_CLOUD_ACCESS_TOKEN
        );
        if (wantsLiveExport && !adminExportAllowed(req)) {
          return sendJson(res, 403, { error: 'Admin export token is required for live BigQuery export.' });
        }
        const events = Array.isArray(body.events) ? body.events.slice(0, 100) : [];
        const result = await exportMetricsToBigQuery({ events });
        return sendJson(res, result.error ? 502 : 200, result);
      }

      if (method === 'GET' && pathname === '/api/google/cloud-functions') {
        return sendCacheableJson(req, res, getCloudFunctionsSpec(), 3600);
      }

      if (method === 'GET' && pathname === '/api/google/cloud-readiness') {
        return sendCacheableJson(req, res, googleCloudReadiness(), 300);
      }

      if (method === 'POST' && pathname === '/api/google/firestore-audit') {
        if (!adminExportAllowed(req))
          return sendJson(res, 403, { error: 'Admin token is required for Firestore audit writes.' });
        const body = await readBody(req);
        return sendJson(
          res,
          200,
          await persistGoogleAuditSnapshot({ kind: 'final-audit', summary: body.summary || 'manual audit snapshot' })
        );
      }

      if (method === 'GET' && pathname === '/api/audit/final') {
        return sendCacheableJson(req, res, runFinalMultiAgentAudit({ projectRoot: resolve(__dirname, '..') }), 300);
      }

      if (method === 'GET' && pathname === '/api/knowledge') {
        const cached = getCache('knowledge');
        const snapshot = cached || publicKnowledgeSnapshot();
        if (!cached) setCache('knowledge', snapshot, 3600);
        return sendCacheableJson(req, res, snapshot, 300);
      }

      if (method === 'POST' && pathname === '/api/assistant') {
        const body = await readBody(req);
        const validation = validateAssistantInput(body);
        if (validation.ok === false) return sendJson(res, validation.status, { error: validation.error });
        const { value: answer, durationMs } = await measure(() => answerElectionQuestion(validation.data));
        logger.info('assistant_call', {
          durationMs,
          jurisdiction: validation.data.jurisdiction,
          mode: answer.mode,
          cards: answer.cards.length
        });
        return sendJson(res, 200, answer);
      }

      if (method === 'GET' && pathname === '/api/civic/elections') {
        const cacheKey = 'civic:elections';
        const cached = getCache(cacheKey);
        if (cached) return sendCacheableJson(req, res, cached, 300);
        const result = await listCivicElections();
        setCache(cacheKey, result, 600);
        return sendCacheableJson(req, res, result, 300);
      }

      if (method === 'POST' && pathname === '/api/civic/voter-info') {
        const body = await readBody(req);
        const validation = validateCivicInput(body);
        if (validation.ok === false) return sendJson(res, validation.status, { error: validation.error });
        const result = await fetchVoterInfo(validation.data);
        return sendJson(res, result.error ? 502 : 200, result);
      }

      if (method === 'GET' && pathname === '/api/calendar-links') {
        const electionDate = searchParams.get('electionDate') || '';
        return sendJson(
          res,
          200,
          { calendarLinks: buildDefaultCalendarLinks(electionDate) },
          { 'cache-control': 'public, max-age=3600' }
        );
      }

      if (method === 'GET' && (pathname === '/api/research-sheet' || pathname === '/api/google/sheets')) {
        const cacheKey = 'google:research-sheet';
        const cached = getCache(cacheKey);
        if (cached) return sendJson(res, 200, cached, { 'cache-control': 'public, max-age=300' });
        const result = await getSheetData();
        setCache(cacheKey, result, result.demo ? 300 : 1800);
        return sendJson(res, result.error ? 502 : 200, result, { 'cache-control': 'public, max-age=300' });
      }

      if (method === 'GET' && pathname === '/api/google/drive-research') {
        const result = await listResearchFiles();
        return sendJson(res, result.error ? 502 : 200, result, { 'cache-control': 'public, max-age=300' });
      }

      if (method === 'GET' && pathname === '/api/openapi') {
        return sendCacheableJson(req, res, openApiSpec, 3600);
      }

      if (pathname.startsWith('/api/')) return sendJson(res, 404, { error: 'API route not found.' });

      return serveStatic(req, res);
    } catch (error) {
      const status = error && typeof error === 'object' && 'statusCode' in error ? Number(error.statusCode) : 500;
      logger.error('request_failed', {
        path: pathname,
        method,
        status,
        error: error instanceof Error ? error.message : String(error)
      });
      return sendJson(res, status, { error: status === 500 ? 'Unexpected server error.' : error.message });
    } finally {
      if (pathname.startsWith('/api/'))
        observeApi(`${method} ${pathname}`, res.statusCode || 200, Date.now() - started);
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = getPort();
  createServer().listen(port, () => {
    logger.info('server_started', { url: `http://localhost:${port}` });
  });
}
