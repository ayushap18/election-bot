// @ts-check
import { getSheetValuesWithGoogleApis } from './googleSdk.js';

const SHEETS_VALUES_ENDPOINT = 'https://sheets.googleapis.com/v4/spreadsheets';

/**
 * Fetches rows from Google Sheets. Official googleapis SDK is attempted first;
 * REST fallback keeps zero-config review working.
 * @param {{spreadsheetId?: string, range?: string, apiKey?: string, timeoutMs?: number}} options
 */
export async function getSheetData({
  spreadsheetId = process.env.GOOGLE_SHEETS_ID,
  range = process.env.GOOGLE_SHEETS_RANGE || 'Research!A1:F200',
  apiKey = process.env.GOOGLE_SHEETS_API_KEY,
  timeoutMs = 7000
} = {}) {
  if (!spreadsheetId || !apiKey)
    return {
      demo: true,
      googleSdkFirst: true,
      values: [],
      message:
        'Set GOOGLE_SHEETS_API_KEY, GOOGLE_SHEETS_ID, and optionally GOOGLE_SHEETS_RANGE to load rows through googleapis.sheets.'
    };

  const sdk = await getSheetValuesWithGoogleApis({ spreadsheetId, range, apiKey, timeoutMs });
  if (sdk.used)
    return {
      demo: false,
      googleSdkUsed: true,
      provider: sdk.provider,
      values: sdk.values || [],
      range: sdk.range || range
    };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const url = `${SHEETS_VALUES_ENDPOINT}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok)
      return {
        demo: false,
        values: [],
        error: `Google Sheets request failed with ${response.status}.`,
        googleSdkFallbackReason: sdk.reason || null
      };
    const data = await response.json();
    return {
      demo: false,
      provider: 'sheets.googleapis.com REST fallback',
      googleSdkFallbackReason: sdk.reason || null,
      values: data.values || [],
      range: data.range || range
    };
  } catch (error) {
    return {
      demo: false,
      values: [],
      error: error instanceof Error ? error.message : 'Google Sheets request failed.',
      googleSdkFallbackReason: sdk.reason || null
    };
  } finally {
    clearTimeout(timer);
  }
}
