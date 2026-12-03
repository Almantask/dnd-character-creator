# Žemaitija 1398 · Veikėjo kūrimas

D&D 5e (2014) character creator for the *Žemaitija 1398* campaign. No login, no backend:
everything is stored in the browser's IndexedDB. Lithuanian first, with English rule terms in brackets.

**Live app:** https://almantask.github.io/dnd-character-creator/

See [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) for the full design.

## CI/CD

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs typecheck, tests and the production build on every push to `main` and on pull requests. Pushes to `main` also deploy `dist/` to GitHub Pages.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm test` | Vitest engine + data-integrity tests |
| `npm run typecheck` | `tsc -b` |
| `npm run build` | Typecheck + production build (base `/dnd-character-creator/` for GitHub Pages) |
| `npm run sync` | Regenerate `src/data/baltic-gods.json` and `src/data/zemaiciai-1398.generated.json` from the sibling repos `../baltic-gods` and `../dnd-zemaiciai-2` |

## What is in this version (plan phases 1–3)

- 10-step card-carousel wizard: kraštas ir rasė, klasė ir lygis, kilmė ir kalbos (PHB p.125 duplicate resolver), tikėjimas (Baltic pantheon), savybės ir talentai, pasaulėžiūra (1398 scenarios), burtai (shown only for casters), įranga ir monetos (1398 aliases, firearms), istorija (7 campaign hooks, private secrets), vardas ir eksportas.
- Live stats bar, non-destructive stepper, sources & optional-rules dialog.
- „Mano veikėjai“ gallery, PDF export/import on the official 5e fillable sheet (`src/assets/pdf`): every field filled with Lithuanian text (Inter font embedded), the character data embedded as a PDF attachment for lossless re-import, and best-effort import of sheets filled by hand or in other tools; secrets only on request; UUID collision → update or copy. Old `.json` backups still import.
- „Kopijuoti anketą“ in the campaign's template (secrets never included).
- Content: PHB races/classes/subclasses/backgrounds/feats/spells plus selected XGtE, TCoE, VGM, MPMM and DMG items.

## Not yet (later phases)

- Phase 4: content for the remaining sourcebooks.
- Phase 5: interactive sheet, level-up, progression tree, multiclassing.
