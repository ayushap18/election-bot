// @ts-check
import { generateWithGeminiSdk } from './googleSdk.js';

const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';

function extractText(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  return parts
    .map((part) => part.text || '')
    .join('\n')
    .trim();
}

function safeParseJson(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

export async function askGemini({ prompt, timeoutMs = 8000 }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  if (!apiKey) return null;

  const sdk = await generateWithGeminiSdk({ prompt, apiKey, model, timeoutMs });
  if (sdk.used && sdk.text) {
    const parsed = safeParseJson(sdk.text);
    return parsed || { raw: sdk.text, googleProvider: sdk.provider, googleSdkUsed: true };
  }

  const url = `${GEMINI_ENDPOINT}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, topP: 0.8, responseMimeType: 'application/json' }
      }),
      signal: controller.signal
    });
    if (!response.ok) {
      const message = await response.text();
      return {
        error: `Gemini request failed with ${response.status}`,
        detail: message.slice(0, 240),
        googleSdkFallbackReason: sdk.reason || null
      };
    }
    const data = await response.json();
    const text = extractText(data);
    const parsed = safeParseJson(text);
    return (
      parsed || {
        raw: text,
        googleProvider: 'generativelanguage.googleapis.com REST fallback',
        googleSdkFallbackReason: sdk.reason || null
      }
    );
  } catch (error) {
    return {
      error: 'Gemini request failed or timed out.',
      detail: error.message,
      googleSdkFallbackReason: sdk.reason || null
    };
  } finally {
    clearTimeout(timer);
  }
}
