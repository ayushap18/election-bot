# Threat Model

BallotGuide handles civic information, which requires strong nonpartisan behavior, privacy-aware telemetry, and careful external API handling.

## Assets

- User questions and selected jurisdiction/persona.
- Server-side Google API keys.
- Official-source research cards.
- Browser trust and cached PWA assets.
- Optional analytics, Sheets, Drive, Civic, Gemini, and Maps integrations.

## Security goals

- Do not expose secrets to the browser.
- Do not store or transmit raw political questions to analytics.
- Avoid XSS, path traversal, and malicious static file access.
- Keep election guidance nonpartisan and source-grounded.
- Continue working safely without external API access.

## Main threats and mitigations

| Threat                       | Mitigation                                                                                                                  |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| API key leakage              | Keys are read from environment variables on the server. Client config exposes only safe booleans and optional public GA id. |
| XSS through assistant output | Client renders with `textContent`, not `innerHTML`; CSP restricts scripts to self and Google tag.                           |
| Static path traversal        | Static server decodes, normalizes, and bounds paths to `public/`.                                                           |
| Oversized request bodies     | Server enforces a 100 KB JSON body limit.                                                                                   |
| Abuse or scraping            | API routes use rate limiting.                                                                                               |
| CORS misuse                  | Production can set `ALLOWED_ORIGIN`; unmatched origins are rejected.                                                        |
| Clickjacking                 | `X-Frame-Options: DENY` and CSP `frame-ancestors 'none'`.                                                                   |
| Sensitive telemetry          | Logs redact fields matching key/token/secret/authorization/message/question. GA events avoid raw questions.                 |
| Partisan manipulation        | Assistant refuses requests asking who to vote for or which party/candidate is best.                                         |
| Date misinformation          | Content warns users to verify exact dates with official election authorities.                                               |
| Stale cached data            | Static assets use bounded cache windows; `/api/knowledge` uses TTL and ETag; exact dates are never invented.                |

## Security headers

The server applies:

- Content-Security-Policy
- X-Content-Type-Options
- X-Frame-Options
- Referrer-Policy
- Permissions-Policy
- Cross-Origin-Opener-Policy
- Cross-Origin-Resource-Policy
- Strict-Transport-Security in production

## Residual risks

- Official election pages can change after the research date.
- Google Civic API coverage is jurisdiction- and election-dependent.
- GA4 and other production services must be configured under the deployer's privacy policy.
- The local in-memory cache is per-process; production multi-instance deployments should use a shared cache such as Redis if consistency is required.

## Pre-submission audit commands

```bash
npm run lint
npm test
npm run test:full
npm run test:node
npm run test:load
```

Recommended manual checks:

- Search the repository for accidental secrets: `grep -R "AIza\|sk-\|GEMINI_API_KEY=" .`.
- Review CSP if adding any third-party script.
- Re-run tests after changing service worker or static serving code.
