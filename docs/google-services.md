# Google Services Integration

BallotGuide demonstrates Google service depth while keeping the base submission reliable without credentials. Every key is server-side or explicitly public and optional.

## 1. Gemini API

File: `src/services/gemini.js`

The assistant can call Gemini server-side when `GEMINI_API_KEY` is configured. The browser never sees the key.

Flow:

1. User submits a question to `/api/assistant`.
2. Server validates and length-limits the input.
3. The retrieval layer selects official-source timeline cards.
4. The server builds a constrained, nonpartisan prompt.
5. Gemini returns a structured answer.
6. If Gemini is unavailable, the app uses deterministic local guidance.

Environment variables:

```bash
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-2.5-flash
```

## 2. Google Civic Information API

File: `src/services/civic.js`

Endpoints:

- `GET /api/civic/elections`
- `POST /api/civic/voter-info`

These endpoints use `GOOGLE_CIVIC_API_KEY` when configured. The app handles missing keys by returning safe official next steps instead of failing.

Environment variable:

```bash
GOOGLE_CIVIC_API_KEY=your_key_here
```

Coverage note: Civic Information API coverage is mainly for US addresses and supported elections. Users should still verify with state or local election officials.

## 3. Google Calendar links

File: `src/services/calendar.js`

The app generates no-auth Google Calendar event-template links for reminders. This avoids OAuth setup for the challenge while meeting the planning need.

Production upgrade path:

- Add Google Identity Services OAuth.
- Enable Google Calendar API in Google Cloud.
- Request the minimal Calendar scope required.
- Create events through Calendar API only after explicit user consent.

## 4. Google Sheets API

Files: `src/services/googleSheets.js`, `src/services/sheets.js`

Purpose:

- Store research-source rows in a controlled sheet.
- Experiment with jurisdiction configuration or translations from a Sheet.
- Keep content updates separate from code releases.

Environment variables:

```bash
GOOGLE_SHEETS_API_KEY=your_key_here
GOOGLE_SHEETS_ID=spreadsheet_id
GOOGLE_SHEETS_RANGE=Research!A1:F200
```

Endpoint:

- `GET /api/research-sheet`
- `GET /api/google/sheets`

Missing configuration returns a demo payload with clear setup guidance.

## 5. Google Drive API or Drive folder link

Files: `src/services/googleDrive.js`, `src/services/drive.js`

Purpose:

- Maintain an official-source evidence folder for judges or collaborators.
- Optionally list read-only file metadata from a configured Drive folder.
- Expose only safe public metadata to the client.

Environment variables:

```bash
GOOGLE_DRIVE_API_KEY=your_key_here
GOOGLE_DRIVE_FOLDER_ID=drive_folder_id
GOOGLE_DRIVE_RESEARCH_FOLDER_URL=https://drive.google.com/drive/folders/...
```

Endpoint:

- `GET /api/google/drive-research`

## 6. Google Analytics 4 / Google tag

Files: `src/utils/observability.js`, `public/app.js`

Purpose:

- Optional page and interaction telemetry.
- API timing events can be emitted without storing the user's actual question.
- Config is exposed only when `GOOGLE_ANALYTICS_ID`, `PUBLIC_GA_MEASUREMENT_ID`, or `GA_MEASUREMENT_ID` is a valid `G-...` id.

Environment variable:

```bash
GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
```

Privacy rules:

- Do not send raw assistant questions.
- Do not enable Google signals in the default configuration.
- Do not use telemetry for political profiling.

## 7. Google Maps links

File: `src/services/maps.js`

Purpose:

- Enrich location-style Civic API records with Google Maps search URLs.
- Avoid exposing a Maps API key in the basic version.
- Provide a safe upgrade path to Places or Maps JavaScript API if needed.

Environment variable for an optional referrer-restricted browser key:

```bash
PUBLIC_GOOGLE_MAPS_API_KEY=your_referrer_restricted_key
```

## Why the app still works without keys

Judges can run and test the project immediately. Google services improve the experience when configured, but the core assistant does not depend on external network availability.

## 8. BigQuery aggregate metrics export

Files: `src/services/googleCloud.js`, `infra/bigquery/election_events_schema.json`

Purpose:

- Export aggregate reliability metrics such as event name, jurisdiction ID, response time, cache hit, and status code.
- Exclude raw questions, addresses, names, party preference, demographic targeting data, and vote choice.
- Demonstrate production-grade analytics without violating the civic/privacy mission.

Endpoints:

- `GET /api/google/bigquery/schema`
- `POST /api/google/bigquery/export`

Live export requires `ADMIN_EXPORT_TOKEN` in addition to Google Cloud credentials.

## 9. Firebase Hosting and Firestore

Files: `firebase.json`, `firestore.rules`, `firestore.indexes.json`, `infra/firebase/README.md`

Purpose:

- Host the static PWA on Firebase Hosting.
- Optionally store consented user preferences or public audit snapshots in Firestore.
- Keep Firestore locked down by default and explicitly block political preferences, vote choices, and street addresses.

Endpoint:

- `GET /api/google/firebase-config`

## 10. Cloud Functions and Cloud Run

Files: `functions/index.js`, `cloudbuild.yaml`, `Dockerfile`, `infra/cloud-functions/README.md`

Purpose:

- Deploy the same HTTP server as a Cloud Functions Gen 2 function.
- Deploy the same container to Cloud Run with Cloud Build.
- Preserve the security headers, validation, rate limiting, cache strategy, and server-side key policy across deployment targets.

Endpoints:

- `GET /api/google/cloud-functions`
- `GET /api/google/cloud-readiness`

## 11. Google service registry

File: `src/services/googleRegistry.js`

Purpose:

- Centralize every Google integration and its status.
- Make `/api/google/status` auditable by judges.
- Separate implemented services from configured credentials so the project remains runnable without external setup.
