// @ts-check

const SHEETS_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

/**
 * Reads a configured Google Sheet range. Returns demo metadata when not configured.
 * @param {{sheetId?: string, range?: string, apiKey?: string, timeoutMs?: number}} [options]
 */
export async function fetchSheetValues(options = {}) {
  const sheetId = options.sheetId || process.env.GOOGLE_SHEETS_ID || '';
  const range = options.range || process.env.GOOGLE_SHEETS_RANGE || 'Sources!A1:F200';
  const apiKey = options.apiKey || process.env.GOOGLE_SHEETS_API_KEY || process.env.GOOGLE_CIVIC_API_KEY || '';

  if (!sheetId || !apiKey) {
    return {
      demo: true,
      rows: [],
      message:
        'Set GOOGLE_SHEETS_ID and GOOGLE_SHEETS_API_KEY to load curated research, jurisdiction, or translation rows from Google Sheets.'
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs || 7000);
  try {
    const url = `${SHEETS_BASE}/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(range)}?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return { demo: false, rows: [], error: `Google Sheets request failed with ${response.status}.` };
    const data = await response.json();
    return { demo: false, range: data.range, rows: data.values || [] };
  } catch (error) {
    return { demo: false, rows: [], error: error.message };
  } finally {
    clearTimeout(timer);
  }
}
