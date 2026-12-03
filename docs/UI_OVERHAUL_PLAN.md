# UI/UX Overhaul Plan: "Forge a Legend" (Žemaitija 1398)

**Goal:** Make the creator feel like a modern game's character creation screen (think the *Baldur's Gate 3* / *Solasta* creation flow, D&D Beyond's builder, DnD Cauldron's cards) instead of a themed web form. It should keep the Baltic 1398 woodcut identity from [IMPLEMENTATION_PLAN.md §1](../IMPLEMENTATION_PLAN.md) and the [style reference](assets/style-reference.jpg).

**Scope:** presentation layer only: `src/styles/`, `src/components/**`, `App.tsx`, `index.html`. The rules engine (`src/engine/*`), data (`src/data/*`), store shape and tests are not touched, apart from small UI-only store fields such as `heroPanelOpen` or `soundOn`.

---

## 1. Where the UI stands today (audit)

Observed in the running app at 1366×850 and ~800px wide:

| Area | Problem |
| :--- | :--- |
| **App shell** | Header holds five equal-weight buttons (Vedlys, Mano veikėjai, Importuoti JSON, Šaltiniai, LT). Nothing says "game". The 1398 world art is never shown. |
| **Live stats bar** | Six identical parchment chips. HP, AC and the rest look like form labels, not a HUD. No feedback when a value changes. |
| **Stepper** | Ten small pills squeezed into the footer. On narrow screens they scroll sideways and the labels get cut off. Completion only shows as a ✓. |
| **Card pickers** | Cards are text only (name, pills, a `dl` of stats). There is no art, no class or race identity, and no sense of rarity. The selected state is just an amber outline. |
| **Abilities step** | Point buy, standard array and rolling use `<select>` boxes and a data table, so it feels like a spreadsheet. The 🎲 roll is instant, so the dice have no drama. |
| **Spells / Equipment** | Long, dense grids of cards with filters as bare `<select>`s. No icon language for schools, damage types or item slots. |
| **Gallery / Sheet** | Saved characters are plain list cards with five buttons each. The sheet reads as a summary page, not a character screen. |
| **Feedback** | No rewards, transitions or progress sense. You can't see your hero take shape while you build them. |

What already works and must be kept: AA-checked palette, keyboard and screen-reader support (native `dialog`/`popover`, `aria-pressed`, a carousel with a live region), bilingual labels, the non-destructive stepper, and Carousel/Grid + search.

---

## 2. Design direction

### 2.1 Concept: "Illuminated woodcut × game HUD"
- **World layer (background):** dark timber/twilight canvas with a dimmed, blurred crop of the style-reference art (sacred grove, fire, stone idols) behind the stage, plus slow ember particles. Each step can shift the backdrop tint: dawn for Race, forge-red for Class, grove-green for Faith, indigo for Spells.
- **HUD layer (chrome):** semi-opaque dark panels with thin gold-foil borders, carved corner ornaments and inner glow. This replaces the flat timber header and footer bands.
- **Artifact layer (content):** parchment cards that behave like collectible **playing cards**. They have an art band, a gold frame, a rarity or source gem, a hover tilt and a "slam" select animation.

### 2.2 Visual language upgrades
- **Tokens:** keep the current palette names and add *gold-foil* (`#c9a14a → #f3d98b` gradient), *ember* glow, *ghost* panel (`rgb(20 14 9 / .78)` + `backdrop-filter`) and elevation levels 0–4. Re-run the contrast check for every text/background pair.
- **Type:** Cinzel stays for display. Add **Cinzel Decorative** for the H1 and the reveal card only. Alegreya stays for body text, Inter for numbers and controls (with tabular numerals for stats).
- **Iconography:** extend the existing `ORNAMENTS` path-data registry, which the PDF export also uses, with:
  - 13 class sigils, 6 ability glyphs, 8 spell-school seals, damage-type marks and item-slot icons.
  - Single-stroke woodcut style, all plain `path` data, so the DOM and the PDF render them the same way.
- **Card art:** every race, class and background card gets an **art band**. Phase 1 uses generated SVG scenes (sigil + gradient + ornament border), so no art assets are required. The art band is a slot (`art?: string`), so commissioned or illustrated art can be dropped in later without layout changes.
- **Rarity/source framing:** frame colour by provenance. Campaign-mapped (1398) = gold, PHB = bronze, supplements = silver, legacy/MPMM = indigo. This turns the current `SourcePill` into a quick visual cue.

### 2.3 Motion principles
- Motion confirms a choice, rewards progress or explains a cause and effect (for example "+2 JĖG" floats from the race card into the stat).
- Never block input. Durations are 150–400 ms, and the big reveal is the only exception.
- **`prefers-reduced-motion`:** all motion falls back to opacity fades, and particles and tilt are turned off.
- Build with platform features first: View Transitions API for step changes, `@starting-style` for entry, CSS `transform` for tilt and dice. Add a small motion library only if dice physics needs one (see §7).

---

## 3. New app shell (layout)

```
┌──────────────────────────────────────────────────────────────────────┐
│ ☀ ŽEMAITIJA 1398   [Legend 62% ▓▓▓▓▓▓░░░]        ⚙  LT  ☰ Herojai   │  ← slim HUD top bar
├──────────────┬────────────────────────────────────┬──────────────────┤
│ QUEST LOG    │  STAGE                             │ HERO PANEL       │
│ ✦ 1 Rasė  ✓  │  Step title + flavour line         │  [portrait/      │
│ ✦ 2 Klasė ✓  │                                    │   sigil frame]   │
│ ▶ 3 Kilmė    │  Card carousel / step content      │  Name · Lv 1     │
│ ○ 4 Tikėj.   │                                    │  ♥ 12  ⛨ 15  ⚡+2 │
│ ○ 5 Savybės  │                                    │  ability hexagon │
│ ...          │                                    │  traits gained   │
│ 🔒 7 Burtai  │                                    │  "Missing: 2"    │
├──────────────┴────────────────────────────────────┴──────────────────┤
│  ◀ Atgal          [ 2 choices left on this step ]         Toliau ▶  │  ← action bar
└──────────────────────────────────────────────────────────────────────┘
```

- **Top HUD bar:** emblem, overall **Legend meter** (completion % from `STEPS[].missing`), and icon buttons for settings (sources), language and the heroes menu. Import goes into the heroes menu and the gallery, out of the main bar.
- **Quest log (left rail, ≥1024px):** a vertical list of steps styled as quests, with a status seal (done / current / available / locked or hidden), the current choice summary (`summary()`) and a count of missing items. Conditional steps such as Spells show as **🔒 locked** with a hint ("Pasirinkite burtininko klasę") instead of vanishing.
- **Hero panel (right rail, ≥1280px; a slide-over drawer below that):** live character preview that replaces `LiveStatsBar`:
  - Portrait frame (upload, or class sigil on a race-tinted background), name, race · class · level.
  - **HUD stats:** HP as a heart, AC as a shield, initiative, speed, PB and passive perception, each with an icon and an animated count when it changes.
  - Six-axis **ability radar** (SVG) plus modifier badges.
  - "Gained so far": chips for proficiencies, languages and features, colour-coded by origin (race / class / background).
- **Action bar (bottom):** Back / Next, plus a context message about what is still missing on this step (from `missing()`). Next pulses gently when the step becomes complete.
- **Mobile (<768px):** top bar, then the stage, then a sticky action bar. The quest log becomes a bottom sheet opened from a "3/10" progress button. The hero panel becomes a floating "hero" button that opens a sheet with the mini-HUD always visible as a strip.
- **Step transition:** the View Transitions API cross-fades the stage and slides the quest seal, and the hero panel stays in place.

---

## 4. Gamification layer

Keep it tasteful. It rewards and guides; it doesn't get in the way.

| Mechanic | Detail |
| :--- | :--- |
| **Legend meter** | 0–100% based on completed required items across visible steps. Milestone ticks at 25/50/75/100 give a small glow pulse. |
| **Step seals** | Completing a step stamps a wax-seal/sun stamp on its quest-log row (a one-off animation). |
| **Cause → effect feedback** | When a choice changes a derived stat, a floating delta (`+2 JĖG`, `ŠK 13 → 16`) flies to the hero panel and the stat ticks up. This uses a diff of `derive()` output before and after an update in a small `useStatDeltas` hook. |
| **Dice that feel like dice** | 4d6-drop-lowest and HP rolls show four animated d6s tumbling, the lowest one fading out, and the total landing in a slot. A "Mesti dar kartą" re-roll counter is shown honestly. Optional dice sound. |
| **Point buy as a resource** | 27 points shown as 27 amber gems or an ember bar that drain as you spend. Each ability is a tile with +/− and a cost preview on hover. |
| **Unlock moments** | When choosing a caster class unlocks the Spells step, its quest row unlocks with a shimmer. Hitting a subclass level makes the subclass picker slide in with a "Nauja galia" badge. |
| **Lore achievements** *(optional, phase 7)* | Hidden, light achievements tied to the setting, such as *Perkūno vaikas* (Tempest Domain + Perkūnas) or *Žemaitis iki kaulų* (Samogitian homeland + local background). Shown as toasts and listed on the sheet. Purely cosmetic. |
| **Final reveal** | Step 10 ends with a "Legend forged" sequence: the hero card flips over and shows the full collectible card (art, name, race/class, top stats and a flavour line), with Save / Sheet / Export actions. |
| **Sound** *(opt-in, off by default)* | Card flip, dice, seal stamp, reveal chord. Tiny files toggled from settings; respects reduced motion and mute. |

---

## 5. Step-by-step redesign

| Step | Redesign |
| :--- | :--- |
| **1 Rasė** | Homeland becomes an **illustrated region picker**: a stylised SVG map of Samogitia with neighbouring realms, with chips kept as an accessible fallback list. Race cards become playing cards with an art band, ASI badges as glyph chips and the 1398 archetype as a gold ribbon. Subrace and ruleset options show as **tabs on the selected card's expanded detail panel**, not a separate panel below. |
| **2 Klasė** | Class cards with sigil art, a hit-die gem, primary-ability glyphs and a "complexity" pip meter (1–3). Level selector as a **level dial or slider** with feature unlock markers. Subclass appears as a second card row that slides in at the threshold level. Feature choices (Fighting Style, etc.) use compact choice cards instead of chip walls. |
| **3 Kilmė** | Background cards with skill and tool icons. Duplicate-proficiency resolver as an inline "conflict" callout with a swap picker. The languages panel becomes a "Kalbos" slot grid (filled and empty slots, with the origin of each). |
| **4 Tikėjimas** | Pantheon shown as a **shrine gallery**: deity medallions in tabs (Svarbiausi / Archyvas / Kita), a synergy highlight glow for the chosen subclass, and a large detail pane with emblem, domains and the baltic-gods.lt link. |
| **5 Savybės** | The biggest rework. The method picker becomes four large mode tiles. **Six ability tiles** (glyph, big score, modifier, racial bonus as a separate badge, ★ primary marker). Standard array and rolls become **drag-and-drop value tokens onto tiles**, with click-to-assign and a keyboard path kept. Dice animation for rolls. The breakdown table goes into a collapsible "Kaip apskaičiuota". HP becomes a heart meter with hit-die art. Feats use the same card component as other pickers. |
| **6 Pasaulėžiūra** | The scenario quiz is presented as **illustrated encounter cards** (scene, three choice buttons), then the alignment card reveal. The 3×3 grid becomes a stylised compass board. |
| **7 Burtai** | A **spellbook UI**: left page shows filters as icon toggles (school seals, level pips, ritual/concentration icons); right page shows spell cards with school colour edges. Cantrip and prepared counters shown as slot gems. The Wizard spellbook/prepared tabs become two book tabs. |
| **8 Įranga** | **Inventory grid with slots**: armour, shield, main/off hand, pack, coins. Equipping drags or clicks an item into a slot and AC/attack deltas animate. Bundle choices (a)/(b) are side-by-side loot cards. Coins shown as a stacked-coin counter (Auksinai / Grašiai / Denarai). |
| **9 Istorija** | The seven hooks become a **"chronicle" scroll** with one hook per section, inspiration chips as quill suggestions, and a progress tick per hook. The secret-notes warning becomes a prominent wax-sealed callout. The 1398 age helper becomes a mini timeline ribbon. |
| **10 Vardas** | Name with a name-suggestion "roll" (if data exists), portrait upload into the frame, then the **final reveal** (see §4). |
| **Gallery** | "Herojų salė": characters as collectible cards (art, name, race/class/level). Hover shows quick stats, a single primary action opens the sheet, and the rest goes into an overflow menu (edit, copy, JSON, delete). Empty state has art and a "Kurti pirmą herojų" call to action. |
| **Sheet** | A **character screen** layout: hero card on the left; tabs for Kova (combat HUD, attacks, resources as pips), Įgūdžiai, Burtai (slot gems), Inventorius, Asmenybė/Anketa. This sets up the later level-up/progression-tree phase (IMPLEMENTATION_PLAN §5–6). |

---

## 6. Component architecture

Split today's `components/ui.tsx` into a small design-system folder:

```
src/styles/
  tokens.css         @theme tokens (colour, elevation, radius, motion durations/easings)
  base.css           body, world backdrop, typography, focus, reduced-motion
  components.css     @layer components: hud-panel, game-card, seal, gem, meter…
src/components/ui/
  HudPanel.tsx       gold-foil framed dark panel (replaces Panel on chrome)
  GameCard.tsx       collectible card: art band, frame tier, badges, tilt, select slam
  StatBadge.tsx      icon + value + animated delta
  Meter.tsx          Legend meter / point-buy gems / HP bar
  Seal.tsx           step status seal
  Dice.tsx           animated d6/dN with reduced-motion fallback
  ChoiceTiles.tsx    big single/multi choice tiles (replaces chip walls where options ≤ 6)
  ChipSelect.tsx     kept for long lists
  Toast.tsx          achievements / unlocks / undo (popover-based, aria-live)
  Icon.tsx           ORNAMENTS + new icon registry renderer
  Modal.tsx, InfoPopover.tsx  (restyled, same API)
src/components/shell/
  TopBar.tsx, QuestLog.tsx, HeroPanel.tsx, ActionBar.tsx, WorldBackdrop.tsx
src/hooks/
  useStatDeltas.ts, useStepProgress.ts, useViewTransition.ts, useSound.ts
```

Rules:
- Existing component APIs (`Panel`, `StepHeading`, `ChipSelect`, `Counter`, `CardPicker`) stay as thin wrappers during migration, so steps can move over one at a time.
- `CardPicker` keeps its behaviour and accessibility (scroll-snap, live region, Carousel/Grid, search) and gets a new visual skin plus an optional **"coverflow"** mode: centre card scaled up, neighbours tilted.
- No inline style colours. Everything goes through tokens so a later light "parchment" theme is cheap.

---

## 7. Tech decisions

| Topic | Decision |
| :--- | :--- |
| Styling | Keep Tailwind v4 + `@theme`, and move component classes into `@layer components`. Use container queries for card layouts that live in both the rails and the stage. |
| Step transitions | `document.startViewTransition` behind a `useViewTransition` helper, with a no-op fallback. |
| Entry/exit animation | CSS `@starting-style` + `transition-behavior: allow-discrete` for dialogs, popovers and toasts. |
| Popovers | Native `popover` + CSS anchor positioning for `?` tooltips, with the centred fallback that already exists. |
| Card tilt / particles | CSS transforms driven by pointer position, plus a lightweight canvas ember layer (pausable, off when reduced motion is on or the tab is hidden). |
| Dice | Start with CSS 3D cube d6s. Only if that falls short, add `motion` (~15 kB) — decided in phase 3. |
| Drag & drop (abilities, inventory) | Native pointer events with full click and keyboard alternatives. No DnD library unless needed. |
| Images | Background art as AVIF/WebP at 2 sizes, `fetchpriority` low, blurred placeholder. Card art is SVG. |
| Modern web guidance | Run the `modern-web-guidance` skill before each phase's CSS/JS work (View Transitions, anchor positioning, scroll-driven animation, dialogs). |
| Performance budget | LCP < 2.0 s on mid-range mobile. No layout shift from the hero panel. JS added by the overhaul < 40 kB gz (excluding art). |

---

## 8. Accessibility & localisation guardrails

- Every new colour pair is checked to **WCAG AA** (4.5:1 text, 3:1 UI), including text on the blurred world backdrop, which always sits on a ghost panel.
- Colour is never the only signal: rarity frames also have a gem shape or label, and step status has a seal glyph and text.
- Every drag interaction has a click and a keyboard path. Every animation respects `prefers-reduced-motion`. Sound is off by default.
- Focus: visible flame ring kept. Step change moves focus to the stage heading. The hero panel drawer is a proper `dialog`.
- All new copy is in Lithuanian first, with English 5e names in brackets per the glossary. No hard-coded English UI strings.
- Hit targets ≥ 44 px on touch. Test at 360, 768, 1024, 1366 and 1920 widths.

---

## 9. Phased rollout

Each phase is shippable on its own; `main` stays deployable (CI + GitHub Pages).

| Phase | Content | Done when |
| :--- | :--- | :--- |
| **P0: Foundations** | Tokens split, `components.css` layer, `Icon` registry + first icon set (abilities, classes), `HudPanel`, `GameCard`, `StatBadge`, `Meter`, `Seal`. World backdrop. | Existing screens render on the new primitives with **no layout change**. Tests green. Contrast check passes. |
| **P1: App shell** | TopBar with Legend meter, QuestLog, HeroPanel (desktop rail + mobile drawer), ActionBar with missing-items message, view transitions between steps. `LiveStatsBar`/`BottomStepper`/`TimberHeader` retired. | Full flow usable at 360–1920 px. Keyboard-only run-through of all 10 steps. |
| **P2: Card pickers** | New `CardPicker` skin + coverflow, GameCard art bands for race/class/background/feats, rarity frames, select animation, `useStatDeltas` floating deltas. Steps 1–3 migrated. | Choosing a race/class visibly feeds the hero panel. Search/grid/carousel behaviour unchanged. |
| **P3: Abilities & dice** | Step 5 rework: mode tiles, ability tiles, gem budget, drag-assign tokens, Dice component, HP heart meter. | All four methods work by mouse, touch and keyboard. The engine's derived values match the old UI for a fixed set of test characters. |
| **P4: Faith, alignment, spells, equipment** | Shrine gallery, encounter-card quiz, spellbook UI, inventory slots + coin counter. | Steps 4, 6, 7 and 8 migrated. Spell filters usable on mobile. |
| **P5: Story, name, reveal** | Chronicle scroll, timeline ribbon, portrait frame, final reveal sequence. | End-to-end "new hero" flow ends in the reveal card and saves. |
| **P6: Gallery & sheet** | Herojų salė cards, character-screen sheet with tabs. | Gallery actions all reachable (overflow menu). Sheet ready to host the level-up tree. |
| **P7: Polish** | Region map, lore achievements, sound, coverflow fine-tuning, illustrated art drop-in, performance pass. | Lighthouse a11y ≥ 95 and performance ≥ 85 on mobile. |

### Status

**P0 + P1 implemented (2026-12-03).**

What was built:
- **Styles:** `src/styles/` split into `tokens`, `base`, `components` (now `@layer components`) and `shell`.
- **Building blocks:** `src/components/ui/` gained `icons.ts` (abilities, stats, 13 classes, UI glyphs; all path data) and `hud.tsx` (`Icon`, `HudPanel`, `StatBadge`, `Meter`, `Seal`, `GameCard`).
- **Shell:** `src/components/shell/` holds `TopBar`, `QuestLog`, `HeroPanel` (+ `HudStrip`), `ActionBar`, `Drawer` and `WorldBackdrop`.
- **Hooks:** `src/hooks/` holds the progress and navigation hooks, plus View Transitions for steps.

Deviations from the plan:
- **Hero panel below 1280 px:** on narrow widths it is a right-hand drawer, with a stat strip above the stage, instead of collapsing to an icon strip.
- **Import:** it now lives only in the gallery. `layout/TimberHeader.tsx` still provides `useImport`, because the PDF-import work was editing it in parallel. Move `useImport` into `shell/` once that work lands, then delete the file.
- **Backdrop art:** it uses the 50 kB reference JPEG as is. AVIF/WebP sizes are deferred to P7.
- **Embers:** there is a settings toggle ("Animuotas fonas"), which acts as the WCAG 2.2.2 pause control.

New colour pairs, computed against the darkest HUD surface:

| Pair | Ratio |
| :--- | ---: |
| gold-bright on HUD panel | 13.8 |
| scroll on HUD panel (quest subtitles) | 14.0 |
| scroll on stat badge (labels) | 11.0 |
| scroll on current quest row | 8.3 |
| timber on amber (seal, primary button) | 6.2 |
| parchment on moss (seal, + delta) | 8.4 |
| parchment on crimson (− delta) | 7.8 |
| moss-light on HUD band | 11.0 |
| gold seal border vs HUD (UI, 3:1) | 3.2 |

Suggested order to see value early: **P0 → P1 → P2 → P3**. That covers the shell and the most-used steps, and is where the "game" feel lands. P4–P7 can be scheduled one at a time.

---

## 10. Verification

- **Unit:** existing Vitest suites stay untouched and green (the engine doesn't change). Add tests for new pure helpers such as `useStepProgress` → `% complete` and the `useStatDeltas` diffing.
- **E2E/visual (new):** add Playwright with:
  - a scripted "create a Tempest cleric" smoke run, screenshots per step at 375 / 1366 px, compared to committed baselines;
  - an **axe-core** scan on every step;
  - a run with `reducedMotion: 'reduce'` emulated.
- **Manual:** one keyboard-only pass and one screen-reader (NVDA) pass per phase. Check the LT/EN toggle on new UI.
- CI: add the Playwright job to `.github/workflows/ci.yml`, with visual diffs as artifacts rather than hard fails until baselines settle.

---

## 11. Risks & open decisions

| # | Decision / risk | Recommendation |
| :--- | :--- | :--- |
| 1 | **Art source**: generated SVG scenes vs. commissioned or AI illustrations for races/classes/deities. | Ship SVG sigil scenes first (zero licensing risk, PDF-compatible). Keep the `art` slot for later illustrations. |
| 2 | **How "gamey"**: achievements and sound could feel gimmicky for a campaign tool. | Keep them in P7, opt-in, cosmetic only. |
| 3 | **Three-column layout on laptops** (1280–1440) could squeeze the stage. | Hero panel collapses to a 72 px icon strip below 1440 px, expanding on demand. |
| 4 | **Motion library**: CSS-only vs. `motion`. | CSS first; decide at P3 dice prototype. |
| 5 | **Drag-and-drop accessibility** on abilities/inventory. | Click-to-select-then-place as the primary model; drag as an enhancement. |
| 6 | **PDF export parity**: new icons must also render in pdf-lib. | All icons as plain path data in the shared registry (existing convention). |
| 7 | **Scope creep into sheet/level-up** (IMPLEMENTATION_PLAN phases 5–6). | P6 only restyles the sheet and leaves slots; level-up logic stays in its own phase. |
