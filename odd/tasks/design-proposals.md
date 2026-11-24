# Design proposals

Objective: three alternative designs of the web app, each served on its own port next to the current one, with the same functions. Branch: `feat/design-proposals` (from `feat/full-swipe`).
Delivery strategy: `ask-on-risk`. Test runner: `npx tsc --noEmit`, `make lint`, and headless Brave screenshots (the web app has no test runner).

## Specs

- **S1** "puedes cargar la skill de impeccable y hacer una anlisis de la interfaz, de posibles mejoras": done as an Impeccable critique, 24/40, saved in `.impeccable/critique/2026-11-22T22-03-28Z__apps-web-src-app.md`.
- **S2** "ofrecerme ademas un diseño alternativo en otro endpoind para no estropear lo que ya tennemos? tiene que tener las mismas funcionalidades, eso si". Refined by L2: "Hazme las tres opciones en 3 puertos diferentes para ver las diferencias". The three options offered were:
  - "Cola de lectura": the home starts with what is pending (Unread · N); collections and tags take second place; a calm, light paper look without halos.
  - "Biblioteca editorial": a magazine or book look, with lots of type, columns and strong hierarchy; the folders become shelves or sections.
  - "Herramienta compacta": dense and fast, for sorting hundreds of links; a compact list, visible keyboard shortcuts, and per-row actions with text.
- **S3** The current design on :3001 stays as it is. Each proposal is the same code, switched by `NEXT_PUBLIC_RV_DESIGN`, built into its own `.next-<name>` and served by `make designs` on :3002 (queue), :3003 (editorial) and :3004 (compact).
- **S4** The swipe delete stays as it is (L2: "en principio déjalo así").
- **S5** (L5) "me puedes hacen en otro puerto la mejora sobre mi version actual?": the reading queue structure with the app's current colors. The user left gradients to us (L6), so two designs: flat ("queue-own") and with the app's halos ("queue-glow").
- **S7** (L8) "el compact quitalo, y el selector cambialo por algo más moderno, o en un sitio donde pegue mas. podrias aparte dieñar alguna anternativa mas? podiras merar la animacion que ya existe en otra version tambien?": Compact removed; the picker is a menu in the header; a new "focus" design; a "motion" design, the current one with reworked animations.
- **S8** (L10) Remove editorial and focus; two new designs to compare (shelf, poster); the motion design with more impact and more efficiency; the reading queue only on paper ("read queu deja solo el de paper dejare el glow solo dispoinble en la mía").
- **S9** (L12) Two new designs unrelated to Poster (herbarium, darkroom), Focus back but improved, and one more in Poster's line (riso): "quiero la opcion 2, otro con focus pero mejorado y otro ademas con poster en la linea a ver que podria ser".
- **S6** (L5) "seria posible tener alguna version mas y tener la posibilidad de cambiar de layaout en caliente?": a picker on every page switches the design in place, kept per browser in the `rv-design` cookie; it replaces the per-port builds of S3. "Current" stays the default.

## Tasks

- [x] T1 (S3) The design switch (`src/config/design.ts`, `data-design` on `<html>`), per-design CSS and fonts files, `distDir` from `NEXT_DIST_DIR`, and `make designs`. Route: inline.
- [x] T2 (S2 queue) The queue design. Route: delegated (Writer trigger (a): three independent units with disjoint edit surfaces, launched together).
- [x] T3 (S2 editorial) The editorial design. Route: delegated, same reason.
- [x] T4 (S2 compact) The compact design. Route: delegated, same reason.
- [x] T5 (S2, S3) Seam check: all three builds, the current build unchanged, README section, commit. Route: inline.
- [x] T7 (S7) Compact removed; the picker moved to a header menu next to the bell; "focus" and "motion" designs. Route: picker inline; focus and motion delegated (Writer trigger (a): two independent CSS-only units, disjoint surfaces).
- [x] T8 (S8) Editorial, focus, queue-own and queue-glow removed; shelf and poster designs; motion reworked. Route: three CSS-only units delegated in parallel (Writer trigger (a)).
- [x] T9 (S9) Focus restored from 0eefe27 and improved (Public Sans replaces the slashed-zero UI face); riso, herbarium and darkroom designs. Route: four CSS-only units delegated in parallel (Writer trigger (a)); registration in config, layout and README inline.
- [x] T6 (S5, S6) Runtime design switch (cookie, layout attributes, context, picker), queue CSS split into structure and paper palette, the two own-color variants, per-port builds removed. Route: inline.

## Log

- L1 (2026-11-22, user): "puedes cargar la skill de impeccable y hacer una anlisis de la interfaz, de posibles mejoras y ofrecerme ademas un diseño alternativo en otro endpoind para no estropear lo que ya tennemos? tiene que tener las mismas funcionalidades, eso si"
- L2 (2026-11-23, user): "Hazme las tres opciones en 3 puertos diferentes para ver las diferencias". On the swipe delete: "Porque sale como más grave? En principio déjalo así".
- L3: While the critique ran, another local server (`webserve`, from retro-games-collection) held 127.0.0.1:8080. The web app's `API_ORIGIN` points there. The user was asked to move ReadVault's API to 8081 in `.env`. Until then, proposals are checked with `API_ORIGIN=http://[::1]:8080`.
- L4: T2-T4 built by three parallel writers. Seam check: `tsc` ok, `make lint` ok (golangci-lint not installed, skipped), the current design builds, `make designs` serves :3002 queue, :3003 editorial, :3004 compact with 151 list entries each; :3001 has no `data-design`. `next build` adds each `.next-<name>` to `tsconfig.json` include; kept so the tree stays clean after `make designs`. Known gaps: themeColor and nav `aria-current` live in layout.tsx (unchanged); the queue's unread count reads up to 10 pages because the API has no total.
- L5 (2026-11-23, user): "de las 3 versiones elegidas la unica que me gusta es la del puerto 3002, pero los colores me gustan mas los mios (aunque la mejora sea sin degradado). me puedes hacen en otro puerto la mejora sobre mi version actual? seria posible tener alguna version mas y tener la posibilidad de cambiar de layaout en caliente?"
- L6 (2026-11-23, user), on flat or with halos: "como consideras mejor, eso me da igual."
- L7: T6 checked in headless Brave on :3001: each of the 6 designs renders from the cookie at 1280 and 390 px with no horizontal scroll; the picker switches current -> queue-own -> compact -> current on the same page (no reload) and sets the cookie. The branch was rebased onto `feat/tag-autocomplete`.
- L8 (2026-11-23, user): "el compact quitalo, y el selector cambialo por algo más moderno, o en un sitio donde pegue mas. podrias aparte dieñar alguna anternativa mas? podiras merar la animacion que ya existe en otra version tambien?"
- L9: T7 checked on :3001 in headless Brave: the 7 designs render from the cookie at 1280 and 390 px with no horizontal scroll, and the menu sits on the header's first line in each. The menu switched current -> queue-own on the same page. The search field's flex basis went from 18rem to 15rem so the menu fits on the line. Focus's interface face draws a slashed zero in dates.
- L10 (2026-11-23, user): "editorial y focus quitalos, y diseña otros dos para comparar, mi esfectos me gustaban, los nuevos no estan mal pero puede ser mas imapctamtnes y eficientes a la vez? me gusta el impacto del mio por ejemplom, busco algo asi / read queu deja solo el de paper dejare el glow solo dispoinble en la mía"
- L11: T8 checked on :3001: the 5 designs (current, motion, queue, shelf, poster) render at 1280 and 390 px with no horizontal scroll and the menu on the header's first line. Motion measured 3-5x less GPU work than Current in a headless trace (the aurora's blur replaced by gradients); shelf and poster leave no running animation once a page settles.
- L12 (2026-11-24, user): "esto ya son muy buenos diseño, quiero saber que diferencia hay entre la current y la current mejorada para que realmente sea mejor, despues tambien me encata mucho el estilo de la de poster, y por ultimo me gustaria saber si podria generar un par de diseño mas, y otro que ademas fuera con el estilo focus". Answer to the follow-up question: "quiero la opcion 2, otro con focus pero mejorado y otro ademas con poster en la linea a ver que podria ser".
- L13: T9 checked on :3001: the 9 designs render from the cookie at 1280 and 390 px with no horizontal scroll and the menu on the header's first line; every rule of the four designs is scoped; `tsc` ok. Each writer reports `document.getAnimations()` empty once a page settles. Known gaps: riso's ink mapping needs CSS `round()`/`mod()`; darkroom frames on desktop clip long titles instead of line-clamping; save, delete, swipe and mark-read not exercised on real data.
