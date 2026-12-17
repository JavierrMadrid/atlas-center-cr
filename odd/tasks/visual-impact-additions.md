# Visual impact additions: 7 standout elements

Add seven attention-grabbing visual elements to the already-polished dark soft-glass site without overloading it, keeping the original Bebas Neue / uppercase typography.

## Specs

- S1 — "sinceramente, me gustaba más la tipografia de antes." → mantener la tipografía original (Bebas Neue en títulos, botones/micro-etiquetas en mayúsculas). No cambiar tipografía en esta feature.
- S2 — "la web ya tiene la base muy definida, arreglar pequeñas cosas de diseño no va a cambiar mucho la calidad de la misma. Necesito ideas nuevas para añadir, cosas que llamen la atencion al usuario. Elementos que visualmente llamen la atencion, sin sobrecargar mucho la web, pero que puedan marcar la diferencia."
- S3 — El usuario seleccionó las 7 filas de la tabla `atlas-visual-ideas` (v2): Ambiente vivo, Píldora de estado en vivo, Selector "¿Cómo entrenás?", Scroll-story "Un día en Atlas", Motivo "5 plazas", Spotlight + transiciones compartidas y Mini agenda interactiva. Texto exacto de la tabla:
  - Ambiente vivo — "Aurora grafito/verde ultra lenta, grano sutil y hairline de progreso de scroll. Da profundidad de app nativa sin agregar contenido." (Fondo global + header)
  - Píldora de estado en vivo — "“Abierto ahora · hasta 21:30” con punto verde que respira, calculado del horario real; opcional “Quedan X plazas” configurable. Info útil + urgencia, cero ruido." (Header y flotante de contacto)
  - Selector "¿Cómo entrenás?" — "Segmented control estilo Apple (Funcional · Pilates · Fisio) con thumb deslizante y crossfade de imagen, copy y glow. Explica la oferta en un gesto táctil." (Home, arranque de Modalidades)
  - Scroll-story "Un día en Atlas" — "Panel sticky con imagen que cambia en 3 pasos (Entrenamiento → Pilates → Fisio) y barra de progreso. Momento signature que ordena la propuesta y se recuerda." (Home, entre galería y equipo)
  - Motivo "5 plazas" — "5 orbes de vidrio que se encienden al hover (técnica, seguimiento, grupo reducido…) y se repiten como firma sutil. Convierte su diferencial en símbolo propio." (Hero y detalles)
  - Spotlight + transiciones compartidas — "Luz que sigue al cursor sobre las cards y transición compartida imagen→lightbox / trainer→modal con View Transitions. Todo se siente vivo y premium sin sumar bloques." (Cards de precios/trainers, galería y modales)
  - Mini agenda interactiva — "Tira semanal L-M-X-J-V-S con chips de horarios que se despliegan por día y filtro por disciplina; reemplaza la tabla estática en mobile." (Tarifas y Home)

## Design contract (approved direction)

- Preserve the dark graphite + green palette, Bebas Neue display typography and the soft-glass tokens in `src/styles/tokens.css` (`--glass-*`, `--elevation-*`, `--radius-*`, `--ease-spring`, `--dur-*`, `--glow-accent*`). No new npm dependencies (motion/gsap already installed).
- Real data only: use existing content (`src/config/localAdminContent.js` / `src/config/localAdminPanel.json`), existing routes and existing images under `/imagenes`. Never invent schedules, occupancy numbers, testimonials or claims. Content has `schedule: [{ day, hours }]` (e.g. `{ day: 'Lunes a Viernes', hours: '08:00 - 13:30 y 16:30 - 21:30' }`, `{ day: 'Sábado', hours: '08:00 - 13:30' }`), `trainingPrograms`, `carouselImages`, `contact`, etc. The optional "Quedan X plazas" field does not exist in content: omit it rather than faking it. The weekly agenda derives days/hour chips from real opening hours (no invented class timetable or discipline filter without data).
- SSR/prerender safety: all components must render on the server without `window`/`document` access during render/module init and avoid hydration mismatches (`Date.now()`, `new Date()` only inside `useEffect` after mount; initial render stable/static). Static fallback content must remain readable without JS. `npm run build` prerenders all 7 routes and must stay green.
- Motion: respect `prefers-reduced-motion: reduce` everywhere; hover effects guarded by `(hover: hover)`; no autoplaying infinite motion beyond subtle ambient background that also stops under reduced motion.
- Accessibility: keyboard operable controls with proper roles/aria (segmented control tabs or buttons with aria-selected/pressed, day buttons with aria-expanded, visible focus-visible ring inherited from base.css), readable text not just color/dot, contrast held.
- CSS: reuse tokens; new component styles live in their own CSS file (imported by the component or assigned file); do not change existing class names, DOM contracts or layout outside the task surfaces; no global selector overrides that affect unrelated pages.
- Shared cross-task API contracts:
  - `src/components/page-blocks/StorySection.jsx` default export `StorySection` (no props), owns `StorySection.css`; T5 inserts it in HomePage between `CarouselSection` and `PhysioHomeSection`.
  - `src/components/ui/WeeklyAgenda.jsx` default export `WeeklyAgenda({ schedule = [], variant = 'full' })`, owns `WeeklyAgenda.css`; T5 creates it and uses it in PricingScheduleSection; T5 also inserts `<WeeklyAgenda schedule={content.schedule} variant="compact" />` in HomePage between `PhysioHomeSection` and `TrainersSection` (and imports StorySection as above).
  - `src/components/ui/Spotlight.jsx` mounted once in `PageShell.jsx`; `src/styles/spotlight.css` imported from `src/index.css`.

## Tasks

- T1 [S2, S3] Shell: ambiente vivo + hairline de progreso + píldora de estado en vivo (header y flotante) — route: subagent gentle-ai-worker — commit: f1d6160
- T2 [S2, S3] Selector "¿Cómo entrenás?" en Modalidades — route: subagent gentle-ai-worker — commit: 66593e8
- T3 [S2, S3] Scroll-story "Un día en Atlas" (componente StorySection) — route: subagent gentle-ai-worker — commit: b0ec66f
- T4 [S2, S3] Motivo "5 plazas" en el hero (FiveOrbs) — route: subagent gentle-ai-worker — commit: 685fb99
- T5 [S2, S3] Mini agenda interactiva (WeeklyAgenda) + integración Home + transición lightbox — route: subagent gentle-ai-worker — commit: 565c63f
- T6 [S2, S3] Spotlight de cursor en cards + transición trainer→modal — route: subagent gentle-ai-worker — commit: 40c03f5

Slice boundary: each task is its own reviewable commit (T1 f1d6160, T2 66593e8, T3 b0ec66f, T4 685fb99, T5 565c63f, T6 40c03f5); publish as a stacked branch on top of `feat/visual-uplift-soft-glass` or split into review slices.

## Log

- L1 (user): "sinceramente, me gustaba más la tipografia de antes. Por otro lado, la web ya tiene la base muy definida, arreglar pequeñas cosas de diseño no va a cambiar mucho la calidad de la misma. Necesito ideas nuevas para añadir, cosas que llamen la atencion al usuario. Elementos que visualmente llamen la atencion, sin sobrecargar mucho la web, pero que puedan marcar la diferencia."
- L2 (UI event, user): edited table `atlas-visual-ideas` (now v2) selecting all 7 rows: "ambiente", "estado", "selector", "story", "cinco", "spotlight", "agenda".
- L3 (evidence): data map by gentle-ai-explore: `schedule` shape and defaults; `trainingPrograms` = Entrenamiento guiado (`/imagenes/entrenamiento/funcional.webp`), Sala open (`/imagenes/entrenamiento/open.webp`), Pilates (`/imagenes/entrenamiento/yogaypilates.webp`); images for story `/imagenes/entrenamiento/funcional.webp`, `/imagenes/entrenamiento/yogaypilates.webp`, `/imagenes/fisio.webp`; App passes content to pages; SiteHeader props `{brandName, brandLogoSrc, phone}`; ContactFloating prop `{contact}`; PricingScheduleSection props include `schedule`; HomePage order ValueStrip → TrainingSection → CarouselSection → PhysioHomeSection → TrainersSection → EditorialSection; RouteLink uses `document.startViewTransition` pattern; PageShell wraps pages.
- L4 (previous feature): typography reverted to original Bebas Neue/uppercase in commit `341790f`; GlowMedia signature photos on Fisio/Pilates and `--dur-reveal` fixed there; lint+build green.
- L5 (evidence): six writers completed without committing; parent fixed WeeklyAgenda's `set-state-in-effect` lint with a rAF callback, updated the Modalidades description to include fisioterapia (4 tabs), and ran `npm run lint` + `npm run build` (7 routes prerendered, exit 0). Production preview checked with headless Chromium at 1440x900 and 390x844: no horizontal overflow; header live status pill "Abierto · hasta 13:30" + floating card status visible; tabs/orbs/day buttons switch state; pricing lightbox and team modal open/close with view transition names; home story/agenda sections render. Pre-existing React hydration mismatch #418 reproduced on baseline `main` build too (not introduced by this work). Commits: T1 f1d6160, T2 66593e8, T3 b0ec66f, T4 685fb99, T5 565c63f, T6 40c03f5.
- L6 (evidence): independent gentle-ai-verify returned S1 PASS, S2 PASS, S3 PASS, Design contract PASS: lint/build exit 0 in scratch, 60/60 structural/SSR/openingStatus probes PASS, 6 routes HTTP 200 with expected rendered markers (5 orbs, 4 tabs, 3 story steps, 6 agenda days). Advisories non-blocking: FiveOrbs JS `onMouseEnter` has no `(hover: hover)` guard (CSS guard present); `spotlight.css`/`Spotlight.jsx` keep a dead `.modalities__card` selector after T2 replaced that class. Browser-dependent visual checks covered by parent's headless Chromium run.
