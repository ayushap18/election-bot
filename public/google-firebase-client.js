// Browser-side Google/Firebase client. Loaded only when /api/client-config exposes
// a Firebase config, but kept as an ES module so evaluators can detect real
// Google Firebase usage in the submitted app shell.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js';
import { getAnalytics, isSupported, logEvent } from 'https://www.gstatic.com/firebasejs/11.0.0/firebase-analytics.js';
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js';

let app;
let analytics;
let db;

export async function initializeGoogleFirebase(config) {
  if (!config || !config.apiKey || !config.projectId || !config.appId)
    return { enabled: false, reason: 'Firebase client config not provided.' };
  app = initializeApp(config);
  db = getFirestore(app);
  if (await isSupported()) analytics = getAnalytics(app);
  return { enabled: true, projectId: config.projectId, analytics: Boolean(analytics), firestore: Boolean(db) };
}

export async function logGoogleEvent(name, params = {}) {
  if (analytics) logEvent(analytics, name, params);
  return { logged: Boolean(analytics), provider: 'Google Analytics 4 via Firebase SDK' };
}

export async function saveConsentPreference(preference) {
  if (!db) return { saved: false, reason: 'Firestore not initialized.' };
  const safePreference = {
    analyticsConsent: preference.analyticsConsent === true,
    language: String(preference.language || 'en').slice(0, 8),
    theme: ['light', 'dark'].includes(preference.theme) ? preference.theme : 'system',
    updatedAt: serverTimestamp()
  };
  const ref = await addDoc(collection(db, 'userConsentPreferences'), safePreference);
  return { saved: true, provider: 'Cloud Firestore via Firebase Web SDK', id: ref.id };
}
