# Contributing

Thank you for improving BallotGuide.

## Development setup

```bash
npm ci
npm run lint
npm test
npm run test:full
npm run test:node
npm run test:load
```

## Rules for content changes

- Use official election authorities or primary sources.
- Add source metadata in `src/data/electionKnowledge.js`.
- Avoid exact dates unless they come from a current official notice.
- Do not add partisan recommendations.
- Keep wording plain and process-focused.

## Rules for code changes

- Add JSDoc to exported functions.
- Keep client rendering safe with `textContent`.
- Do not expose API keys to the browser.
- Update tests for new routes, jurisdictions, or UI controls.
- Update `docs/research.md` when adding or changing source-backed content.

## Pull request checklist

- [ ] `npm run lint` passes.
- [ ] `npm test` passes.
- [ ] `npm run test:full` passes.
- [ ] `npm run test:node` passes.
- [ ] `npm run test:load` passes or performance impact is explained.
- [ ] New official sources are documented.
- [ ] Accessibility and security docs are updated when relevant.
