# Firebase Hosting and Firestore Path

Firebase is optional. It gives the project a Google-native deployment and persistence path without making the demo depend on credentials.

- Hosting serves the static PWA in `public/`.
- API routes can be rewritten to Cloud Run service `ballotguide-api`.
- Firestore rules only allow authenticated users to store consented preferences; political preferences, vote choices, and street addresses are explicitly blocked.
- Public audit snapshots are read-only at runtime.

Required variables for client config endpoint:

```bash
FIREBASE_PROJECT_ID=
FIREBASE_WEB_API_KEY=
FIREBASE_APP_ID=
FIREBASE_AUTH_DOMAIN=
FIREBASE_MEASUREMENT_ID=
```
