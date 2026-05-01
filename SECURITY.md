# Security Policy

## Supported version

This challenge submission is a single-package demo. Security updates should target the current `main` branch or the submitted ZIP contents.

## Reporting a vulnerability

For a real deployment, route vulnerability reports to the project owner privately before public disclosure. Include:

- Affected route or file.
- Steps to reproduce.
- Expected vs actual behavior.
- Whether any secret, user data, or election-related content was exposed or altered.

## Security posture

- No secrets are committed; `.env.example` contains placeholders only.
- Google keys are server-side environment variables.
- Optional GA4 uses a public measurement id only and must not receive raw user questions.
- Client rendering avoids `innerHTML`.
- Static file serving is path-bounded.
- API routes are rate-limited and input-validated.
- The assistant has nonpartisan refusal logic.

## Deployment checklist

- Set `NODE_ENV=production` to enable HSTS.
- Set `ALLOWED_ORIGIN` to the production origin.
- Use HTTPS.
- Rotate Google keys if they were ever exposed during testing.
- Review CSP before adding any third-party script.
