import { createServer } from '../src/server.js';

const appServer = createServer();

/**
 * Google Cloud Functions Gen 2 HTTP adapter. It reuses the same Node request
 * handler, security headers, validation, rate limiting, and Google service demo
 * fallbacks as the local server.
 */
export function ballotguideHttp(req, res) {
  appServer.emit('request', req, res);
}
