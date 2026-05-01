// @ts-check
import { listDriveFilesWithGoogleApis } from './googleSdk.js';

const DRIVE_FILES_ENDPOINT = 'https://www.googleapis.com/drive/v3/files';

/**
 * Lists approved official-research documents from Google Drive. Official
 * googleapis SDK is attempted first; REST fallback supports limited judges.
 * @param {{folderId?: string, apiKey?: string, timeoutMs?: number}} options
 */
export async function listResearchFiles({
  folderId = process.env.GOOGLE_DRIVE_FOLDER_ID,
  apiKey = process.env.GOOGLE_DRIVE_API_KEY,
  timeoutMs = 7000
} = {}) {
  if (!folderId || !apiKey)
    return {
      demo: true,
      googleSdkFirst: true,
      files: [],
      message: 'Set GOOGLE_DRIVE_API_KEY and GOOGLE_DRIVE_FOLDER_ID to list research files through googleapis.drive.'
    };

  const sdk = await listDriveFilesWithGoogleApis({ folderId, apiKey, timeoutMs });
  if (sdk.used) return { demo: false, googleSdkUsed: true, provider: sdk.provider, files: sdk.files || [] };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const query = new URLSearchParams({
      key: apiKey,
      q: `'${folderId.replaceAll("'", '')}' in parents and trashed=false`,
      fields: 'files(id,name,mimeType,webViewLink)',
      pageSize: '50'
    });
    const response = await fetch(`${DRIVE_FILES_ENDPOINT}?${query.toString()}`, { signal: controller.signal });
    if (!response.ok)
      return {
        demo: false,
        files: [],
        error: `Google Drive request failed with ${response.status}.`,
        googleSdkFallbackReason: sdk.reason || null
      };
    const data = await response.json();
    return {
      demo: false,
      provider: 'drive.googleapis.com REST fallback',
      googleSdkFallbackReason: sdk.reason || null,
      files: Array.isArray(data.files) ? data.files : []
    };
  } catch (error) {
    return {
      demo: false,
      files: [],
      error: error instanceof Error ? error.message : 'Google Drive request failed.',
      googleSdkFallbackReason: sdk.reason || null
    };
  } finally {
    clearTimeout(timer);
  }
}
