# Visual uplift: soft glass (Apple-like clean & polished)

Unify the site's flat UI elements (buttons, cards, inputs, static pages) with the existing dynamic elements using one soft-glass dark visual language. Keep the graphite + green palette; the leap is cleanliness, softness and polish.

## Specs

- S1 — "hay algunos elementos en ella que todavia me parecen un poco planos (botones, algunas paginas, etc) y no concuerdan con otros elementos que si son mas naturales, mas dianmicos y visualmente mas bonitos y que encajan mejor en cuanto a limpieza" → los elementos planos deben alcanzar el mismo nivel de pulido y movimiento que los dinámicos.
- S2 — "Un estilo totalmente limpio, suave, al estilo apple" → estética limpia, suave y pulida en todo el sitio.
- S3 — "me referia al estilo limpio, pulcro que tienen, mas que a la paleta de colores" (aclaración del usuario) y "vale, me gusta la direccion" → mantener la paleta oscura grafito + verde; ejecutar la dirección soft-glass aprobada en tokens, botones, cards, inputs, overlays, páginas estáticas, armonización de efectos y tipografía.

## Design contract (approved direction)

All tasks share these tokens (T1 creates them in `src/styles/tokens.css`; T2–T4 consume them by name):

- Glass: `--glass-bg: rgba(20, 24, 26, 0.58)`, `--glass-bg-strong: rgba(20, 24, 26, 0.76)`, `--glass-border: rgba(255, 255, 255, 0.09)`, `--glass-border-strong: rgba(255, 255, 255, 0.16)`, `--glass-blur: blur(20px) saturate(160%)`.
- Elevation: `--elevation-rest`, `--elevation-hover`, `--elevation-overlay` (soft tinted shadows + inset top highlight, no pure-black heavy shadows). Keep `--shadow-soft` and `--shadow-lift` as aliases to the new scale so no old rule breaks.
- Radius: `--radius-container: 20px`, `--radius-overlay: 24px`, `--radius-field: 14px`, `--radius-pill: 999px`. No mixed hardcoded radii; use tokens.
- Motion: `--ease-spring: cubic-bezier(0.22, 1, 0.36, 1)`, `--dur-hover: 200ms`, `--dur-reveal: 640ms`. Respect `prefers-reduced-motion`.
- Accent/glow: `--glow-accent: rgba(125, 170, 79, 0.32)`, `--glow-accent-soft: rgba(125, 170, 79, 0.16)`. Every effect uses the site green/graphite palette; no purple/pink defaults.
- Buttons: primary soft green gradient (top `--btn-green-top: #2f7618` down to `--btn-green`) with inset top highlight + soft green shadow (`--btn-green-shadow`, `--btn-green-shadow-hover`); secondary/ghost is glass; hover lifts 2px, press scales 0.98; buttons are sentence case (no uppercase), weight 600, tracking 0.
- Headings (superseded by L8): the Manrope/sentence-case experiment was reverted; the original Bebas Neue display typography, uppercase section titles and uppercase button typography are restored (soft-glass styling stays).
- Surfaces: translucent glass fill + 1px `--glass-border` hairline + `--elevation-rest`, hover `--elevation-hover` + translateY(-2px). Modals/lightbox/drawer/floating/mobile bar get `backdrop-filter` + `-webkit-backdrop-filter` with `--glass-blur` and `--radius-overlay`.
- Motion on static pages: `Reveal` entrance + small stagger (60–90ms) for card groups; one signature image per page with toned-down GlowMedia; no layout changes.

## Tasks

- T1 [S1, S2, S3] — Design tokens + base controls & heading typography — route: subagent gentle-ai-worker — commit: 58038f0
- T2 [S1, S2, S3] — Glass surfaces & overlays (pricing/contact, floating, header, footer) — route: subagent gentle-ai-worker — commit: 00be97f
- T3 [S1, S2, S3] — Effects harmonization & palette tokens (sections + ui effects) — route: subagent gentle-ai-worker — commit: dbda7a2
- T4 [S1, S2, S3] — Reveal motion on static pages + dead-code cleanup — route: subagent gentle-ai-worker — commit: ce3d523
- T5 [S1, S2, S3] — Verification fixes: restore original display typography (L8), GlowMedia signature figures, reveal duration — route: subagent gentle-ai-worker — commit: 341790f

Slice boundary: T1+T2 = 496 authored lines (first reviewable slice, commits 58038f0 + 00be97f); T3+T4 follow as the second slice (dbda7a2 + ce3d523).

## Log

- L1 (user): "La web está bien pero hay algunos elementos en ella que todavia me parecen un poco planos (botones, algunas paginas, etc) y no concuerdan con otros elementos que si son mas naturales, mas dianmicos y visualmente mas bonitos y que encajan mejor en cuanto a limpieza. Quiero que analices la web y propongas algunos cambios para darle un salto visual. Un estilo totalmente limpio, suave, al estilo apple"
- L2 (user): "cuidado al usar los subagentes, has puesto un modelo muy caro. Quiero que todos los agentes corran con el mismo modelo, deepseek v4.1 flash. Puedes elegir entre el Fast o el nomral y entre distintos effort, pero no te salgas de ese modelo"
- L3 (assistant proposal): table `atlas-visual-uplift` + phased soft-glass direction (tokens, buttons, cards/inputs, overlays, static-page Reveal, effects harmonization, typography/cleanup); recommended "Apple dark glass" evolution.
- L4 (user): "vale, me gusta la direccion. EN cuanto a lo de apple, me referia al estilo limpio, pulcro que tienen, mas que a la paleta de colores"
- L5 (evidence): audit by gentle-ai-explore (2026-12-17): flat treatments at `src/styles/base.css:190-268` (buttons), `src/styles/pricing-contact.css:53-66,256-270` (cards), `:488-535` (inputs), `:186-228` (schedule), `:594-606` (lightbox no blur); dynamic components at HeroSection (`BorderGlow`), TrainingSection (`GlowMedia`), TrainersSection (`BounceCards`/`FlipCard`), CarouselSection (`DepthCarousel`), hero `SplitFlapText`; Reveal absent from Fisio/Pilates/Pricing/Contact/NotFound; hardcoded purple/pink defaults in `BorderGlow.jsx:66-72`/`BorderGlow.css:61-70`; radius drift 5–28px; glass only in header (`header-hero.css:16-18`); `src/App.css` unused.
- L6 (evidence): all four writers completed without committing; parent ran `npm run lint` (clean exit) and `npm run build` (vite + ssr + prerender all 7 routes OK, exit 0); production preview screenshots checked on Home, Tarifas y horarios, Contacto and Fisioterapia with no horizontal overflow (`scrollWidth == innerWidth`); commits 58038f0 (T1), 00be97f (T2), dbda7a2 (T3), ce3d523 (T4) on `feat/visual-uplift-soft-glass`.
- L7 (evidence): independent gentle-ai-verify returned S1 PASS, S2 PASS, S3 FAIL: uppercase still applied to section/card headings, `.contact-float__pill` button still uppercase/800, static pages (Fisio/Pilates) lacking the signed GlowMedia image, `.reveal` using `--dur-slow` instead of `--dur-reveal`. T5 fixes these; verify after fix.
- L8 (user requirement change): "sinceramente, me gustaba más la tipografia de antes." → se revierte la tipografía a Bebas Neue en títulos y mayúsculas en botones/eyebrows; se mantiene el resto del lenguaje soft-glass. T5: GlowMedia en fotos de Fisio/Pilates + `.reveal` con `--dur-reveal` + tipografía original restaurada (commit 341790f); lint + build verdes.
