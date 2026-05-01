# Accessibility Notes

BallotGuide is built to be usable by first-time voters, low-bandwidth users, keyboard-only users, screen-reader users, and mobile users.

## Implemented features

- Semantic page structure with `header`, `nav`, `main`, `section`, and clear headings.
- Skip link to move directly to main content.
- Labels for inputs and selects.
- ARIA live regions for assistant status and offline/online state.
- Keyboard-friendly timeline, cards, buttons, and form controls.
- Visible `:focus-visible` outlines.
- High contrast mode.
- Large text mode.
- Dark mode toggle and system color-scheme support.
- Reduced-motion media query.
- Print-friendly CSS for election checklists.
- Language selector with persistent preference and `document.documentElement.lang` update.
- No unsafe `innerHTML` rendering in the client app.

## Internationalization accessibility

The UI includes translations for English, Spanish, Portuguese, French, Indonesian, and Hindi. Language selection is persisted in `localStorage`. The selected language is applied to the `lang` attribute so assistive technologies can switch pronunciation rules.

## PWA and low-connectivity support

- Service worker caches the app shell and offline page.
- `/api/knowledge` is cached with stale-while-revalidate behavior.
- Offline indicator informs users when network access changes.
- The app remains useful offline for already-cached process education.

## Audit checklist

Run the static tests:

```bash
npm test
npm run test:full
npm run test:node
```

Manual checks before submission:

- Navigate the app with Tab, Shift+Tab, Enter, and Space.
- Confirm focus is always visible.
- Check the language selector changes interface text and the HTML `lang` attribute.
- Toggle dark mode, high contrast, and large text.
- Zoom to 200% and verify there is no horizontal scrolling for primary content.
- Use a screen reader to confirm labels and live status messages.
- Print the page and confirm the checklist remains readable.

## WCAG mapping

| Area           | Implementation                                                            |
| -------------- | ------------------------------------------------------------------------- |
| Perceivable    | High contrast, large text, dark mode, semantic headings, labels.          |
| Operable       | Keyboard controls, skip link, visible focus, reduced motion.              |
| Understandable | Plain-language step cards, glossary, warning messages, language selector. |
| Robust         | Semantic HTML, ARIA live regions, no unsafe HTML injection.               |
