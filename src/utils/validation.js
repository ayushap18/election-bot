// @ts-check

import { jurisdictionIds } from '../data/electionKnowledge.js';

const MAX_MESSAGE_LENGTH = 1200;
const MAX_ADDRESS_LENGTH = 300;
const SAFE_ID = /^[a-z0-9-]+$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Escapes text for safe display in HTML contexts.
 * The client primarily uses textContent, but this helper is covered by tests and useful for server-rendered docs.
 * @param {unknown} value Value to escape.
 * @returns {string} HTML-escaped string.
 */
export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Normalizes a text input by collapsing whitespace and enforcing a maximum length.
 * @param {unknown} value Input value.
 * @param {number} [maxLength=1200] Maximum returned length.
 * @returns {string} Normalized text.
 */
export function normalizeText(value, maxLength = MAX_MESSAGE_LENGTH) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

/**
 * Validates an assistant request body and returns normalized data.
 * @param {Record<string, unknown>} [body={}] Parsed request body.
 * @returns {{ok: true, data: {message: string, persona: string, jurisdiction: string, electionDate: string}} | {ok: false, status: number, error: string}}
 */
export function validateAssistantInput(body = {}) {
  const message = normalizeText(body.message);
  const persona = normalizeText(body.persona || 'first-time-voter', 64);
  const jurisdiction = normalizeText(body.jurisdiction || 'india', 32).toLowerCase();
  const electionDate = normalizeText(body.electionDate || '', 32);

  if (!message) return { ok: false, status: 400, error: 'Message is required.' };
  if (message.length > MAX_MESSAGE_LENGTH)
    return { ok: false, status: 413, error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.` };
  if (!SAFE_ID.test(persona)) return { ok: false, status: 400, error: 'Persona is invalid.' };
  if (!jurisdictionIds.includes(jurisdiction)) {
    return { ok: false, status: 400, error: `Jurisdiction must be one of: ${jurisdictionIds.join(', ')}.` };
  }
  if (electionDate && !DATE_RE.test(electionDate))
    return { ok: false, status: 400, error: 'Election date must use YYYY-MM-DD format.' };
  return { ok: true, data: { message, persona, jurisdiction, electionDate } };
}

/**
 * Validates a Google Civic Information voter-info lookup request.
 * @param {Record<string, unknown>} [body={}] Parsed request body.
 * @returns {{ok: true, data: {address: string, electionId: string}} | {ok: false, status: number, error: string}}
 */
export function validateCivicInput(body = {}) {
  const address = normalizeText(body.address, MAX_ADDRESS_LENGTH);
  const electionId = normalizeText(body.electionId || '', 40);

  if (!address)
    return { ok: false, status: 400, error: 'A US residential address is required for Civic Information lookup.' };
  if (address.length > MAX_ADDRESS_LENGTH)
    return { ok: false, status: 413, error: `Address must be ${MAX_ADDRESS_LENGTH} characters or fewer.` };
  if (electionId && !/^[0-9A-Za-z_-]+$/.test(electionId))
    return { ok: false, status: 400, error: 'Election ID contains unsupported characters.' };
  return { ok: true, data: { address, electionId } };
}

/**
 * Checks if the runtime is production.
 * @returns {boolean} True when NODE_ENV=production.
 */
export function isProduction() {
  return process.env.NODE_ENV === 'production';
}
