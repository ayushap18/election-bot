// @ts-check

/**
 * Returns configured Drive research-folder metadata. The project intentionally keeps
 * write operations out of the runtime unless OAuth/service-account setup is added.
 */
export function getDriveResearchConfig() {
  const folderUrl = process.env.GOOGLE_DRIVE_RESEARCH_FOLDER_URL || '';
  return {
    configured: Boolean(folderUrl),
    folderUrl,
    message: folderUrl
      ? 'Official research snapshots can be opened from the configured Google Drive folder.'
      : 'Set GOOGLE_DRIVE_RESEARCH_FOLDER_URL to expose a read-only Drive folder for source PDFs, screenshots, and research snapshots.'
  };
}
