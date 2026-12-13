# Edubits · Zen design system

Edubits uses warm paper surfaces, serif headings and a restrained coral accent. The landing page gives the headline room to breathe. Study tools keep labels, inputs and results close together.

## Theme and color

The source of truth is `frontend/src/styles/variables.css`. Use semantic variables in feature styles. The theme utility reads the saved choice, falls back to the system preference and sets `data-theme` on the document root.

| Role | Token | Light | Dark |
| --- | --- | --- | --- |
| Canvas | `--paper` | #f2f0e3 | #1f1f1f |
| Body text | `--ink` | #2e2e2e | #d1cfc0 |
| Accent fill | `--coral` | #f76f53 | #f76f53 |
| Text on coral | `--on-coral` | #1f1f1f | #1f1f1f |
| Accent text and focus | `--accent-text` | #a13d28 | #ff9983 |
| Success | `--success` | #14672e | #58c775 |
| Warning | `--warning` | #845003 | #e5a50a |
| Error | `--danger` | #ae1d29 | #ff878b |

Use `--surface` through `--surface-4` for layers. These mix 4%, 7%, 10% and 13% ink into paper. Borders use 14%, 28% and 40%. Use `--muted` for supporting copy and the inverse pair for prominent actions. Pair status colors with text or an icon.

## Type and layout

- Junicode and Junicode Italic load locally as WOFF2 with Georgia fallback. Use `font: var(--page-heading)` for tool titles. It scales from 36 to 64 px at the default root size.
- Bricolage Grotesque with system fallbacks sets body copy and controls. Use 16 px body text, 14 px supporting text and 12 px captions.
- Spacing steps are 4, 8, 12, 16, 24, 32 and 48 px. Reserve the 96 px section gap for wide editorial layouts.
- Radius steps are 4, 6, 8, 12, 16 and 24 px. Shared buttons use a 12 px radius and a minimum height of 44 px.
- Allow action rows to wrap. Stack cards on small screens and leave space for bottom navigation and safe areas. Keep decorative effects inside the available width.

## Interaction and accessibility

Use shared button styles from `frontend/src/styles/components.css`, Lucide for interface icons and shared brand SVGs for providers. Give icon-only controls accessible names. Associate labels with form fields and expose filter selection with pressed buttons.

Keep the 2 px keyboard focus outline and 3 px offset. Use native modal dialogs with a name and a close action. Preserve Escape dismissal. Respect reduced motion and retain text alternatives for loading and error states. Shared loaders and toast positioning live in `frontend/src/styles/global.css`.

## Public landing page

Get started opens registration. Existing students can log in directly. The header, footer, authentication pages, previews and favicon use the transparent coral squirrel in `frontend/public/images/edubits-squirrel.svg`. The mark simplifies the [public-domain original](https://openclipart.org/detail/319291/squirrel) for small sizes. The shared footer groups social links, team information, study tools and help below the Edubits heading. A cropped squirrel anchors the lower right.

The resource showcase and four study previews use local examples. Scores and answers stay in the preview. SGPA uses the shared semester calculation. The internal marks example shows only the contribution of two mid-semester tests, each weighted to 10 marks. Keep this distinction visible when changing the samples.

The hero enters in stages. Scroll reveals and statistic counters run once per mount and respect reduced motion. The compiled landing page was checked in desktop Chrome and in 320, 390 and 640 px frames.

## QA baseline · 13 December 2026

Chrome preview checks covered landing, login, registration, signed-in home, Resources, quizzes, grade calculator selection, internal marks, About, Support, profile editing and admin upload. At 1280 and 320 px in light mode and 390 px in dark mode, none of these screens showed document-level horizontal overflow. Signed-in views used sample data. Repeat with live account flows and real devices before release.

The production HTML references about 77.27 kB of gzipped initial JavaScript including module preloads and 7.65 kB of CSS. The grade calculator loads separately at 34.66 kB gzipped. These build estimates exclude fonts, images and API responses. Keep responsive WebP previews and lazy route boundaries. Check network timings separately on a throttled phone connection.

Run `npm run lint`, `node --test tests/gpa.test.js` and `npm run build` from `frontend/` after changes.
