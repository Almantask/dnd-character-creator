# Žemaitija 1398 — D&D 5e (2014) Character Creator Implementation Plan

A standalone, **no-login, IndexedDB-persisted** web application recreating the illustrated card-carousel character creation flow and saved-sheet **level-up / progression tree** of [dndcauldron.com/character-creator](https://dndcauldron.com/character-creator) (Character Creator + saved Character Sheet only), strictly tailored to **D&D 5e (2014)** and all official 5e (2014) supplements, fully themed around **14th-century Samogitia (Žemaitija 1398) and neighboring Baltic/Eastern European realms**, syncing directly with your local campaign & pantheon sources ([dnd-zemaiciai-2](https://almantask.github.io/dnd-zemaiciai-2/#character_creation) and [baltic-gods.lt](https://baltic-gods.lt/)), styled after the attached reference artwork, and featuring **bidirectional vector PDF export & import**.

---

## 1. Visual Design System, Contrast & Aesthetic Direction

![Style Reference — Baltic Alka & Twilight Village](docs/assets/style-reference.jpg)

### Artistic Identity & Visual Harmony with `dnd-zemaiciai-2`
Rather than generic pitch-black dark mode, the UI mirrors both the reference illustration and `dnd-zemaiciai-2`'s **weathered dark-oak frame + warm dawn-parchment chronicle** aesthetic:
- **Warm Timber Chrome Framing Parchment Surfaces:** Navigation bars, drawers, and outer canvas use weathered oak and twilight slate tones (`#1C150E` → `#2B221A`), while active cards, detail sheets, and modals sit on warm linen/parchment (`#F5EFE1` / `#EDE4CE`) so moving between `dnd-zemaiciai-2` and the Character Creator feels like one unified world.
- **Hand-Inked Contours:** Every card, modal, and panel features crisp `2px` dark sepia-ink borders (`#2A1A10` / `#4A2A15`) with organic woodblock shadow offsets (`3px 4px 0 #1A120C`).
- **Twilight Sacred Grove Accents:** Warm *aukuras* (sacred hearth) amber/gold glow on active selections, oak-moss badges on parchment, and folk-woad indigo / lantern-plum accents for spellcasting screens.
- **Baltic Ornamental Motifs (PDF-Safe Path Primitives):** Custom inline SVG dividers and card corner flourishes derived from carved *stabai* (totem bands), woven *juostos* geometric motifs, *žaltys* (sacred serpent) lines, and solar *saulutė* emblems—authored as pure path-data registries so the exact same vector ornaments render in both React DOM and `@react-pdf/renderer`.

### WCAG AA-Verified Color Tokens (`≥ 4.5:1` Text Contrast)

| Role | Token | Hex | Contrast Pairing & Usage |
| :--- | :--- | :--- | :--- |
| **Weathered Timber Shell** | `--bg-timber` | `#1C150E` | Outer chrome & header background (paired with `#F5EFE1` text, `14.8:1`) |
| **Carved Oak Panel** | `--bg-oak` | `#2B221A` | Secondary dark drawers & stepper bar (paired with `#EDE4CE` text, `10.9:1`) |
| **Cliff Umber Surface** | `--bg-umber` | `#3C3126` | Hover/elevated dark controls (paired with `#F5EFE1` text, `9.1:1`) |
| **Dawn Parchment (Primary Cards)** | `--surface-parchment` | `#F5EFE1` | Main card & detail surface (paired with `#26170E` ink text, `14.2:1`) |
| **Aged Scroll (Secondary Cards)** | `--surface-scroll` | `#E6DBC2` | Inset boxes, stat blocks & PDF parchment (paired with `#26170E`, `11.6:1`) |
| **Ink Linework / Primary Text** | `--ink-sepia` | `#26170E` | Body copy, stats, and `2px` hand-drawn borders on parchment |
| **Muted Bark Ink (Subtitles)** | `--ink-muted` | `#543D2B` | English bracketed subtitles & hints on `#F5EFE1` (`7.5:1`, passes AA/AAA) |
| **Aukuras Flame (Primary CTA)** | `--accent-amber` | `#D9822B` | Primary buttons with `#1C150E` dark ink text (`6.8:1`) |
| **Flame Spark (Focus / Active)** | `--accent-flame` | `#FFEC55` | Active border glow & dark-bar highlights on `#1C150E` (`15.1:1`) |
| **Oak Moss (Nature / Valid)** | `--accent-moss` | `#3A4A22` | Badges/text on `#F5EFE1` parchment (`8.4:1`); `#B7CC8A` when on dark oak |
| **Folk Woad Indigo (Lore/Origin)** | `--accent-indigo` | `#2D3859` | Origin/lore pills on `#F5EFE1` (`9.8:1`); `#B8C7EE` when on dark oak |
| **Mystic Lantern Plum (Spells)** | `--accent-lantern` | `#6E2653` | Spell school tags & arcane headers on `#F5EFE1` (`8.6:1`) |
| **Woven Crimson Trim (Alerts)** | `--accent-crimson` | `#8A2424` | Warnings, delete actions & sash dividers on `#F5EFE1` (`7.9:1`) |

### Typography (Static Per-Weight `.ttf` Fonts for Full Lithuanian Diacritics `ą č ę ė į š ų ū ž`)
- **Display / Headings:** `Cinzel` (`Regular`, `Bold`) — carved medieval inscription feel with full Latin-Extended support.
- **Body / Lore / PDF Copy:** `Alegreya` (`Regular`, `Italic`, `Bold`, `BoldItalic`) paired with `Inter` (`Regular`, `Medium`, `Bold`) for crisp numeric modifiers, tables, and compact PDF blocks.
- **PDF Font Guardrail:** Bundle **static** per-weight/per-style `.ttf` files (never variable fonts, which break diacritics and bold/italic resolution in `@react-pdf/renderer` / `fontkit`).

---

## 2. Core Ruleset & Campaign Compliance (`dnd-zemaiciai-2`)

> [!IMPORTANT]
> **Strict Edition Rule:** Unlike `dndcauldron.com` (which runs D&D 5.5e / 2024 SRD 5.2.1), this application strictly implements **D&D 5e (2014)** with **zero 2024 revision rules** (*„2024 m. revizijos (naujojo PHB) nenaudojame“*)—including strict 2014 6-level Exhaustion, 2014 Preparation/Spellbook rules, 2014 Backgrounds (no Origin Feats unless from explicit 2014 setting books), and 2014 Class/Subclass progressions.

| Campaign Guideline & 2014 Rule | Implementation in Creator |
| :--- | :--- |
| **Ruleset:** D&D 5e (2014) + all official 2014 supplements & optional rules | All 28 official 2014 books supported via **Sourcebook Presets** (*Core + Major Expansions* vs. *All Campaign Settings*) + individual book toggles + Tasha's *Customizing Your Origin* & Optional Class Features + optional `DMG`/`TCoE` **Early Firearms** (for *Broliai Bombardieriai* / late-14th-c. siege powder). |
| **Starting Level:** Level 1 (*Pradedame nuo 1 lygio*) | Single unified Level selector in Step 2 defaulting to **Level 1** (adjustable `1–20` for planning, plus post-save Guided Level-Up on the sheet). |
| **All Official Races, Classes & Subclasses** | Includes all 13 classes (**including Artificer** — *Broliai Bombardieriai*) and Level 1–3 subclass selection inside creation. `Žmogus (Human)` marked as default (*Numatytoji*). Duplicate races across `VGM`/`MTF` and `MPMM` are grouped cleanly on one card with a `Legacy / MPMM` ruleset pill. |
| **Original 5e Names in Brackets + Canonical LT Glossary** | Every Lithuanian label for **classes, subclasses, spells, skills, and feats** (plus races/backgrounds) preserves the official English 5e name in brackets—e.g., `Karys (Fighter)`, `Audros sritis (Tempest Domain)`, `Ugnies kamuolys (Fireball)`, `Pastabumas (Perception)`, `Kovinis burtininkas (War Caster)`—governed by a shared `glossary-lt.json` so mechanical terms (*Gelbėjimosi metimas / Saving Throw*, *Pranašumas / Advantage*, *Burtų lizdas / Spell Slot*) never drift. |
| **Bilingual Diacritic-Insensitive Search** | Every search box matches Lithuanian, ASCII-folded Lithuanian (`zemyna` → `Žemyna`, `ugnies` → `Ugnies`), and English (`fireball`, `tempest`, `war caster`) simultaneously. |
| **PHB p. 125 Duplicate Proficiency Resolver** | Whenever Background, Race, Class, or Feat grants a skill or tool proficiency already held, the engine automatically surfaces a **Free Replacement Picker** (any skill, or any tool/language per 2014 PHB rules) so no proficiency is ever silently lost. |
| **Baltic 1398 Lore Equivalents** | Every mapped race, class, and background shows its Žemaitija 1398 identity & story hook (`Kabliukas istorijai`); unmapped official options include *„Rasei ar klasei be atitikmens vietą sugalvosime kartu“*. |
| **Custom Background (*Sava kilmė*)** | Full 2014 PHB Custom Background builder: pick any 2 skills, 2 total tools/languages, custom title, and 1 Feature from any official background. |
| **Baltic Pantheon (`baltic-gods.lt`)** | Dedicated picker synced from `baltic-gods` covering all **174 entries**, explicitly distinguishing **Dievai (147 worshipped deities)**, **Būtybės (11 pact/household spirits)**, and **Asmenys (16 legendary/historical figures)**, plus `Krikščionių Dievas` (Catholic/Orthodox) and `Netikintis / Abejojantis`. |
| **Languages (Aggregated Across All Steps)** | Native `Žemaičių / Lietuvių` auto-assigned; aggregates bonus language slots from Race, Class/Subclass, Background, and Feats; flavors *Druidic* as `Žynių ženklai (Druidic)` and *Thieves' Cant* as `Kontrabandininkų šnekta (Thieves' Cant)`. |
| **Currency** | **Denaras (`CP`)**, **Grašis (`SP` = 10 CP)**, **Auksinas (`GP` = 10 SP = 100 CP)** across equipment, starting wealth, sheet, and PDF. |
| **7 Mandatory Pre-Session Hooks & *Veikėjo anketa*** | Dedicated campaign story step with the campaign's **secret-notes warning**, 1398 birth-year timeline calculator, and verbatim `Kopijuoti anketą` clipboard exporter. |

---

## 3. Character Creation Flow & Feature Architecture

We preserve `dndcauldron.com/character-creator`'s signature card-carousel feel, `?` tooltip popovers, live derived stats bar, alignment scenario quiz, conditional spellcasting step, and fanned choice summary—while adding a **`Carousel | Grid` toggle** for large sourcebook catalogs, **non-destructive clickable stepper navigation**, and exact **2014 rules mechanics**.

```mermaid
flowchart LR
    S1["1. Kraštas ir Rasė (Origin & Race)"] --> S2["2. Klasė ir Lygis (Class, Subclass & Lv)"]
    S2 --> S3["3. Kilmė ir Kalbos (Background & Lang)"]
    S3 --> S4["4. Tikėjimas (Baltic Pantheon)"]
    S4 --> S5["5. Savybės ir Talentai (Stats & Feats)"]
    S5 --> S6["6. Pasaulėžiūra (Alignment Quiz/Grid)"]
    S6 --> S7{"Has Spells?"}
    S7 -- Yes --> S7A["7. Burtai (Known / Spellbook / Prepared)"]
    S7A --> S8["8. Įranga ir Monetos (Gear & GP/SP/CP)"]
    S7 -- No --> S8
    S8 --> S9["9. 1398 Istorija (7 Hooks & Anketa)"]
    S9 --> S10["10. Vardas ir Eksportas (Save · PDF · Anketa)"]
```

### Detailed Step Breakdown & Cross-Step Dependency Rules

1. **Global Chrome & Persistent Controls**
   - **Header:** Branded emblem (`Žemaitija 1398 · Veikėjo kūrimas`), **Sourcebook & Optional Rules Modal** (Presets: *1398 Recommended Core (`PHB`, `XGtE`, `TCoE`, `SCAG`, `CoS`, `MPMM`, `FTD`)* vs. *All 28 Official 2014 Books*, plus toggles for Tasha's *Customizing Origin*, Tasha's *Optional Class Features*, and `DMG`/`TCoE` *Early Firearms*), **UI Language toggle** (`LT` primary / `EN` optional, keeping English 5e names in brackets in LT mode), **Saved Characters (`Mano veikėjai`)**, **`Importuoti iš PDF / JSON`**, and **Live Summary Drawer**.
   - **Non-Destructive Clickable Bottom Stepper:** Displays completed step pills labeled with current choices. Clicking an earlier step never silently wipes unrelated choices: class- or race-specific sub-selections (skills, subclass, spells) are keyed by `classId`/`raceId` in draft state, and changing Class/Race shows a clear summary toast if downstream Feat prerequisites or Proficiencies need re-confirmation.
   - **Scalable Selection Pattern (`Carousel | Grid`):** Every card-selection step defaults to DnD Cauldron's horizontal card carousel (with keyboard `←`/`→` and mobile `scroll-snap` swipe, pinning *Žemaitija 1398* campaign-mapped cards first) plus a 1-click **`Tinklelis (Grid)`** toggle and bilingual search bar for browsing 50–500+ items effortlessly.

2. **Step 1 — Kraštas ir Rasė (14th-Century Origin & Race)**
   - **Homeland Picker (`Iš kur — žemė, kaimas`):** Quick chips for Samogitian lands (*Medininkai, Karšuva, Raseiniai, Kražiai, Ariogala, Palanga, Viduklė*) and 14th-c. neighboring realms (*Aukštaitija / Vilnius / Trakai, Vokiečių Ordino Prūsija / Karaliaučius / Klaipėda, Livonija / Kuršas, Lenkija, Rusėnų žemės / Smolenskas, Aukso Orda / Totoriai, Hanzos miestai / Gotlandas*), plus free-text village input and collapsible *"1398 m. ruduo — Po Salyno sutarties"* setting brief.
   - **Race Selector:** All official 5e (2014) races, subraces, and lineages. `Žmogus (Human)` (Standard, Variant Human, Tasha's Custom Lineage) appears first with a `Numatytoji` badge. Races reprinted in `MPMM` show a clean `2014 Legacy (VGM/MTF) | MPMM` toggle on the same card rather than duplicating cards.
   - **Baltic Lore Cards:** Campaign-mapped races display their 1398 archetype (*Milžinų palikuonis, Laumės vaikas, Barzdukas / Kaukų giminė, Kalvių giminė, Velnio ženklas, Vilkatis*).
   - **ASI Rule Mode:** Classic 2014 fixed racial ASIs vs. Tasha's *Customizing Your Origin* (`+2/+1` or `+1/+1/+1` + swappable racial weapon/armor/tool proficiencies).

3. **Step 2 — Klasė, Subklasė ir Lygis (Class, Subclass & Unified Level)**
   - **Single Unified Level Selector (`1–20`, default `1`):** Lives exclusively here (and in the top stats bar) so class features, subclass unlock thresholds, ASI counts, and spell slots stay synchronized everywhere.
   - **13 Official 2014 Classes:** Illustrated cards for the 12 PHB classes + **Artificer (*Broliai Bombardieriai*)**, showing Baltic 1398 role lore, Hit Die, Primary Abilities, Saving Throws, Armor/Weapon/Tool proficiencies, and Class Skill dropdowns.
   - **Subclass Selector:** Automatically activates when the selected level reaches that class's 2014 subclass threshold (**Level 1:** Cleric, Sorcerer, Warlock; **Level 2:** Druid, Wizard; **Level 3:** Barbarian, Bard, Fighter, Monk, Paladin, Ranger, Rogue, Artificer), listing all official 2014 subclasses with sourcebook tags, `?` feature previews, and inline Baltic deity synergy hints for Cleric Domains / Warlock Patrons.
   - **Class Feature Choices:** Fighting Style, Expertise, Favored Enemy/Terrain (or Tasha's *Deft Explorer* / *Favored Foe*), Eldritch Invocations, Pact Boon, Artificer Infusions, Metamagic, Maneuvers, Totem Spirits, etc.

4. **Step 3 — Kilmė ir Kalbos (Background, Collisions & Aggregated Languages)**
   - **Background Selector:** Pins the **20 campaign-localized 1398 backgrounds** first (displaying `Žemaitijoje 1398 m.` + `Kabliukas istorijai`), followed by all other official 2014 backgrounds. Setting-specific backgrounds that grant free Level 1 Feats (`SCC`, `BGG`, `BMT`, `DSotDQ`) or Guild Spells (`GGR`) carry a clear `Setting Bonus Feat/Spells` badge.
   - **`Sava kilmė` (Custom Background) Builder:** Choose any 2 skills, 2 total tools/languages, custom title, and 1 Feature from any official background.
   - **Automatic PHB Duplicate Proficiency Resolver:** If the chosen Background's skills or tools overlap with Race (Step 1) or Class (Step 2), an inline replacement selector immediately prompts the player to pick any replacement skill or tool/language.
   - **Aggregated Languages Panel:** Auto-assigns native `Žemaičių / Lietuvių`, displays class secret tongues (`Žynių ženklai (Druidic)`, `Kontrabandininkų šnekta (Thieves' Cant)`), and aggregates **all** open language slots granted by Race + Class/Subclass + Background (and updates dynamically if a Step 5 Feat like *Linguist* or *Prodigy* adds more). Regional 1398 pool (`Vokiečių`, `Lotynų`, `Rusėnų`, `Lenkų`, `Prūsų`, plus neighboring `Kuršių / Latgalių`, `Totorių`, `Karaimų`, `Graikų` and optional classic 5e fantasy languages toggle).

5. **Step 4 — Tikėjimas ir Baltų Panteonas (`baltic-gods.lt`)**
   - **Scope & Role Tabs:** `Svarbiausi (27)` *(default curated view)* | `Visas archyvas (174)` | `Krikščionybė ir kt.` (`Krikščionių Dievas — Katalikybė / Stačiatikybė`, `Netikintis / Abejojantis`).
   - **Clear Theological Role Framing:** Explicitly labels and filters `baltic-gods.lt`'s three categories so players understand how each fits a character:
     - **`Dievas` (147 Deities):** Worshipped gods ideal for Clerics, Paladins, Druids, and general devotion (*Perkūnas, Žemyna, Gabija, Giltinė, Medinė, Žvorūna, Teliavelis, Saulė, Laima, Bangpūtys*).
     - **`Būtybė` (11 Spirits & Creatures):** Mythic beings suited for Warlock pacts, Sorcerer origins, or household reverence (*Aitvaras, Laumė, Kaukas, Žaltys, Vilkatis*).
     - **`Asmuo` (16 Legendary / Historical Figures):** Cultural heroes, chroniclers, and ancestors for inspiration or oaths.
   - **Bidirectional Class Synergy:** Highlights deities matching the Subclass chosen in Step 2 (e.g., *Audros sritis / Tempest* → *Perkūnas, Bangpūtys*) and lets Clerics/Warlocks preview or switch to a matching Domain/Patron if inspired here.
   - **Detail Panel:** Custom SVG emblem, Lithuanian & English title/tagline, domain summary, sacred symbols, and direct link to `https://baltic-gods.lt/pantheon/<slug>`.

6. **Step 5 — Savybės ir Talentai (Ability Scores, HP & Feats)**
   - **Sticky Live Derived Stats Bar:** Real-time `Gyvybės (HP)`, `Šarvų klasė (AC)`, `Iniciatyva`, `Greitis`, `Įgudimo premija (+PB)`, and `Pasyvus pastabumas`.
   - **4 Ability Generation Methods:** `Point Buy (27 tšk.)`, `Standard Array (15, 14, 13, 12, 10, 8)`, `4d6 Drop Lowest` interactive roller, and `Manual Adjustment`, with DnD Cauldron-style **Primary Stat Indicators** + Racial/Tasha/Half-Feat ASI breakdown table.
   - **HP Mode:** Level 1 Max Hit Die + Fixed Average (`⌊HitDie/2⌋ + 1`) or Rolled HP per level + `CON mod × Level` + automatic per-level bonuses (*Hill Dwarf* `+1/lv`, *Draconic Sorcerer* `+1/lv`, *Tough* `+2/lv`).
   - **Feats & ASIs (Prerequisite-Validated + Half-Feat Cascade):** Interactive picker for all official 2014 feats whenever unlocked (Variant Human / Custom Lineage / Feat-Background at Lv 1, plus ASI levels `4/8/12/16/19`, Fighter `6/14`, Rogue `10`). Enforces 2014 prerequisites (ability scores, `Spellcasting`/`Pact Magic`, armor proficiency, racial prerequisites for `XGtE` racial feats), applies **Half-Feat `+1` ASIs** immediately to derived stats, and routes any newly granted skills, expertise, languages, or spells (*Fey Touched, Shadow Touched, Magic Initiate, Ritual Caster, Skill Expert, Resilient*) into downstream steps.

7. **Step 6 — Pasaulėžiūra (Alignment)**
   - **Mode 1 — 1398 Samogitian Scenario Quiz:** Illustrated 3-choice moral dilemmas grounded in Autumn 1398 (*Ordino kirtėjai prie šventosios giraitės*, *Salyno sutarties slaptas pasiuntinys*, *Bajorų vaikai įkaitais*, *Gintaro kontrabanda per Nemuną*), revealing a Baltic woodcut alignment card with `Rinktis iš naujo` or `Patvirtinti`.
   - **Mode 2 — Direct 3×3 Grid:** Instant selection across all 9 classic alignments (*Teisėtas Gėris (Lawful Good)*, etc.).

8. **Step 7 — Burtai (Spells — Conditional on Class, Subclass, Race, or Feat)**
   - Activates for any full/half/third/pact spellcaster **or** any martial character with racial/feat spells (e.g., High Elf cantrip, Tiefling legacy spells, *Magic Initiate*, *Fey Touched*, *Ritual Caster*).
   - **True 2014 Casting Models (Not Conflated):**
     - **Known Casters** (*Bard, Sorcerer, Warlock, Ranger, Eldritch Knight, Arcane Trickster*): `Triukai / Cantrips (X liko)` + `Žinomi burtai / Spells Known (Y liko)` counters.
     - **Prepared Casters** (*Cleric, Druid, Paladin `⌊Lv/2⌋`, Artificer `⌈Lv/2⌉`*): Full class spell list automatically unlocked; player selects **`Paruošti burtai / Prepared Spells`** (`Level or Half-Level + Ability Mod`, min 1), with a clear note that prepared spells can be freely swapped after every Long Rest on the saved sheet.
     - **2014 Wizard (`Burtininkas`) Dual-Step:** Tab 1 builds the **`Burtų knyga (Spellbook)`** (`6` Lv1 spells at Lv 1, `+2` per Wizard level); Tab 2 marks **`Paruošti burtai (Prepared)`** (`Wizard Lv + INT mod`, min 1) from that spellbook, while flagging `[Ritualas]` spells in the book as castable unprepared.
   - **Filters & Source Rules:** School (all 8), Spell Level (0–9), Concentration, Ritual, Casting Time (Action / Bonus Action / Reaction), Sourcebook, bilingual search, and Dunamancy gating (`EGW` Chronurgy/Graviturgy).
   - **`+ Bonusiniai burtai` Drawer:** Lists always-prepared/known Domain, Oath, Circle, Patron, Artificer Specialist, Racial, and Feat spells with origin badges (excluded from preparation caps).

9. **Step 8 — Įranga ir Monetos (Equipment & 1398 Currency)**
   - **Two Modes:** **2014 Starting Equipment `(a)/(b)` Bundles** (class choices + background kit) or **Starting Wealth (`Pradiniai auksinai`)** (roll/average GP by class + free catalog shopping in **Auksinai / Grašiai / Denarai**).
   - **Synced `dnd-zemaiciai-2` Town-Shop Flavor Aliases:** Displays canonical 1398 item equivalents synced from your campaign shops alongside bracketed 5e names (e.g., *Bajoro pusiniai plokštiniai šarvai (Half Plate)*, *Vaidilos rūbas (Robes)*, *Kanklės (Lute)*, *Parako statinaitė (Keg of Gunpowder)*).
   - **Automatic Equipped State:** Auto-equips chosen primary armor, shield, and weapons (with toggles for 1H/2H *Versatile* grip) so Step 8 immediately updates live **AC**, **Speed** (checking Heavy Armor STR minimums), **Stealth disadvantage**, and **Weapon Attack/Damage** math.

10. **Step 9 — Žemaitijos 1398 Istorija (*Veikėjo anketa*)**
    - **7 Mandatory Pre-Session Hooks** from `dnd-zemaiciai-2` with clickable **1398 Inspiration Chips**:
      1. *Ryšys su Žemaitija*
      2. *Ką prarado*
      3. *Klausimas apie dievus*
      4. *Ryšys su kitu žaidėju*
      5. *Asmeninis žmogus (giminaitis, mokytojas, mylimasis, priešas)*
      6. *Dvi keistenybės (quirks)*
      7. *Dvi stiprybės*
    - **Appearance, Personality & 1398 Age Helper:** `Amžius (1398 m.)` (live helper displays calculated birth year and how old the character was during key timeline milestones such as the `1382` death of Kęstutis, `1387` Baptism of Aukštaitija, and `1398` Treaty of Salynas), `Išvaizda`, `Būdas, įpročiai`, `Ko nori`, `Ko bijo`.
    - **Secret-Notes Safeguard:** Prominent campaign reminder (*„Veikėjo paslapčių čia nerašykite – jas papasakokite man atskirai“*) paired with a separate, **local-only `Paslaptys ir asmeniniai užrašai` field** that is **never** included in `Kopijuoti anketą` and defaults to **hidden** on PDF export (with an explicit opt-in checkbox for personal printouts).
    - **Compressed Portrait Upload:** Client-side cropper + canvas resizer (`≤ 512×512` WebP/JPEG, `~50–80 KB`) so IndexedDB galleries and exported PDFs stay fast and compact.

11. **Step 10 — Vardas, Peržiūra, Veikėjo Lapas ir Eksportas**
    - **Name Input + Historical 14th-c. Name Generator** by culture (*Žemaičių / Lietuvių*, *Prūsų*, *Rusėnų*, *Vokiečių / Ordino*, *Lenkų*, *Totorių* — male & female pools).
    - **Fanned Choice Card Stack** (Race · Class · Background · Deity) + `Pradėti iš naujo` confirmation modal.
    - **Single IndexedDB Browser Persistence (No Login):** All active drafts, saved characters, and compressed portraits live in one unified **IndexedDB store** (`idb-keyval` + Zustand `persist`—avoiding `localStorage` 5 MB caps and split-storage sync bugs), accompanied by a subtle *"Išsaugota tik šioje naršyklėje — atsarginei kopijai eksportuokite PDF arba JSON"* indicator.
    - **Saved Character Management (`Mano veikėjai`):** Open Interactive Sheet, **`Redaguoti kūrimo vedlyje` (Reopen in 10-Step Creator)**, **Duplicate Character**, Delete, or Export.
    - **Interactive Character Sheet View:**
      - **Combat & Vitals:** HP / Temp HP / Hit Dice roller, Death Saves, **Concentration badge**, **Conditions & strict 2014 6-Level Exhaustion** (auto-displaying active mechanical penalties), Initiative (*incl. Jack of All Trades / Alert / Harengon / Swashbuckler / Gloom Stalker*), Speed, and Passive Perception / Investigation / Insight.
      - **Rest & Limited-Use Resource Engine:** Data-driven `Short Rest` and `Long Rest` buttons that restore `resetsOn: 'short' | 'long'` pools (*Rage, Ki, Channel Divinity, Wild Shape, Second Wind, Action Surge, Bardic Inspiration [Long Rest Lv 1–4 → Short Rest Lv 5+], Sorcery Points, Lay on Hands, Pact Magic vs. Spellcasting slots*, racial/feat `1/day` traits) and prompt **Prepared Casters / Wizards** to swap prepared spells on Long Rest.
      - **Inventory, Equipped Toggles & Campaign Loot:** Toggle *Equipped* armor/shield/weapons, track **Attunement (`Suderinimas` — max 3, or 4–6 for high-level Artificer)**, adjust Denarai/Grašiai/Auksinai, and **add post-creation custom/magic items or `dnd-zemaiciai-2` shop gear** (`+1`/`+2`/`+3` weapons/armor, potions, wondrous items, spellbook scrolls for Wizards).
    - **Export & Import Suite:**
      - **`Eksportuoti PDF` / `Importuoti iš PDF`** (Section 4).
      - **`Kopijuoti anketą`** — character-for-character template match for `almantask.github.io/dnd-zemaiciai-2/#character_creation`.
      - **`Eksportuoti / Importuoti JSON`** — portable raw JSON backup.

### 3A. Character Level-Up, Retraining & Progression Tree (Saved Sheet)
Directly on every saved character sheet (`Mano veikėjai` → Open Sheet), matching DnD Cauldron's `Edit Level` + `Progression tree`:
- **Visual Level 1–20 Progression Tree (`Progreso medis`):** Interactive timeline displaying unlocked and upcoming class/subclass features, Hit Die history, Proficiency Bonus jumps (`+2` → `+6`), Spell Slot / Cantrip scaling, and ASI/Feat milestones.
- **Guided Level-Up & Retraining Flow (`Kelti lygį` / `Redaguoti lygį`):**
  - **Non-Destructive Level History:** Stores choices per level (`levelHistory[1..20]`) so stepping down or editing an earlier level preserves choices cleanly.
  - **Per-Level HP Tracking:** Fixed Average (`⌊HitDie/2⌋ + 1`) or Rolled Hit Die per level; retroactively updates total Max HP whenever `CON` modifier or *Tough* changes.
  - **Milestone Unlocks + 2014 Retraining Swaps:** Prompts newly unlocked Subclass (Lv 1/2/3), ASIs/Feats (`4/8/12/16/19` + Fighter `6/14`, Rogue `10`), Fighting Styles, Expertise, Invocations, Infusions, Metamagic, and new Cantrips/Spells—**plus optional 1-for-1 retraining swaps** on level-up (1 Known Spell swap for Bard/Sorcerer/Warlock/Ranger/EK/AT, 1 Invocation swap for Warlock, 1 Infusion swap for Artificer, and Tasha's *Cantrip/Martial Versatility* at ASI levels).
  - **Scoped 2014 Multiclassing (`Phase 5B`):** Dedicated `src/engine/multiclass.ts` module enforcing 2014 dual ability-score prerequisites (leaving + entering class), the reduced Multiclass Proficiencies table, combined Multiclass Spellcaster slots kept strictly separate from Warlock Pact Magic slots, and non-stacking *Extra Attack* / *Unarmored Defense*.

---

## 4. Bidirectional Vector PDF Export & Import

### Lazy-Loaded Vector PDF Export (`Eksportuoti PDF`)
Generated client-side via dynamically imported (`import()`) **`@react-pdf/renderer`** + **`pdf-lib`** chunks so the ~3 MB PDF/font engine loads **only** when the user exports or imports a PDF:
- **Versioned Lossless Attachment:** `pdf-lib` embeds `character-data.v1.json` (`{ schemaVersion: 1, exportedAt, app: 'zemaiciai-1398-creator', character }`) as a standard PDF EmbeddedFile attachment + custom metadata tag, validated via **Zod + schema migrator** on re-import.
- **Two Print Styles (A4 Default, US Letter Toggle):**
  1. **1398 Kronikos stilius (Illustrated Parchment):** Aged-scroll background (`#F3ECD8`), sepia hand-inked borders (`#26170E`), crimson/amber Baltic geometric headers, path-primitive deity SVG emblem, and portrait frame.
  2. **Spausdinimui (Printer-Friendly Ink):** Pure white background with crisp dark-ink Baltic linework for toner-friendly home printing.
- **Overflow-Safe Multi-Page Layout:**
  - **Page 1 — Pagrindinis veikėjo lapas (Core 5e Sheet):** Character banner (Name, bracketed Race + Baltic Archetype, Class/Subclass/Level, Background, Alignment, 1398 Homeland, Deity, Portrait); 6 Ability Score medallions, Inspiration, `+PB`, 6 Saving Throws, 18 bracketed Skills (`Pastabumas (Perception)`, etc.) with proficiency/expertise diamonds, Passive senses; AC shield, Initiative, Speed, HP/Temp HP/Hit Dice/Death Saves, auto-calculated Weapon & Cantrip Attack table, **Auksinai / Grašiai / Denarai**, compact Equipped Gear & Attunement list, Proficiencies & Languages, and concise combat resource trackers.
  - **Page 2+ — Savybės, Tikėjimas ir 1398 m. Anketa (Auto-Wrapping):** Full Racial Traits, Class & Subclass Features, Feats, Baltic Deity block (`baltic-gods.lt` SVG emblem + lore), complete Inventory overflow, and boxed **Veikėjo anketa** (all 7 mandatory hooks + bio fields; local `Paslaptys` omitted unless explicitly toggled on). Automatically wraps onto an overflow page if feature/story text is long—never clipping text.
  - **Spellbook Pages — Burtų lapas (Spellcasters & Spell-Granting Feats/Races):** Spellcasting Ability, Spell Save DC, Spell Attack Bonus, Slot trackers (Lv 1–9 + Pact Slots), and spells grouped by level showing `[P]` Prepared / `[K]` Spellbook / `[R]` Ritual / `[C]` Concentration badges, school, casting time, range, V/S/M, and duration—with a user toggle between **Compact Reference Table (1 page)** and **Full Spell Cards (auto-paginated)**.

### Two-Tier PDF Import (`Importuoti iš PDF`)
1. **Tier 1 — 100% Lossless Native Round-Trip:** `pdf-lib` extracts `character-data.v1.json` in milliseconds, runs Zod validation + version migration, checks for existing Character UUID collisions (*"Atnaujinti esamą veikėją"* vs. *"Importuoti kaip kopiją"*), and restores every stat, per-level HP roll, spellbook/prepared state, portrait, Baltic deity, and 1398 anketa field with zero loss.
2. **Tier 2 — Targeted External 5e Sheet Importer + Review Modal:** When no native attachment exists, `pdf-lib` inspects AcroForm fields against **two explicit field-mapping adapters** (**Official WotC 2014 Fillable 5e PDF** and **D&D Beyond Exported 2014 PDF**), falling back to lazy-loaded `pdfjs-dist` text extraction for flattened sheets, and opens an **Import Review Modal** highlighting mapped vs. unmapped fields so the player can verify Class, Subclass, Race, Stats, Skills, Equipment, and Spells before saving.

---

## 5. Official 5e (2014) Data Architecture, Modifier DSL & Local Repo Sync

### Declarative Modifier Schema (`ChoiceEffect`)
Rather than hardcoding 120 subclasses and 110 feats inside `calculator.ts`, every race, subrace, class feature, subclass feature, background, feat, and magic item declares typed `ChoiceEffect[]` descriptors in `src/data/types.ts`:
- `statBonus` / `halfFeatAsiChoice` / `statMinimumOverride`
- `proficiencyGrant` / `proficiencyChoice` / `expertiseGrant` (routed through the PHB collision resolver)
- `acFormula` (*Unarmored Defense CON/WIS*, *Draconic Resilience `13 + DEX`*, *Mage Armor*, *Tortle `17`*, *Defense `+1`*, *Integrated Protection `+1`*)
- `hpPerLevelBonus` (*Hill Dwarf*, *Draconic Sorcerer*, *Tough*)
- `speedModifier` / `climbSwimFlySpeed` (*Wood Elf*, *Barbarian Fast Movement*, *Monk Unarmored Movement*, *Mobile*)
- `initiativeModifier` (*Jack of All Trades*, *Alert `+5`*, *Swashbuckler `+CHA`*, *Gloom Stalker `+WIS`*, *Harengon `+PB`*, *War Magic `+INT`*)
- `attackModifier` (*Archery `+2`*, *Dueling `+2`*, *Hex Warrior CHA*, *Battle Smith INT*, *Martial Arts DEX*)
- `spellGrant` (always-prepared vs. expanded class spell list vs. `1/Long Rest` innate cast with chosen ability)
- `resourcePool` (`label`, `maxFormula`, `dieSize`, `resetsOn: 'short' | 'long' | 'dawn'`)

### Modular Content Coverage (All 28 Official 2014 Sources + Local Campaign Repos)

| Layer | Sources Covered |
| :--- | :--- |
| **Core & Major Rules Expansions** | `PHB` (2014), `DMG` (Death Cleric, Oathbreaker, Eladrin/Aasimar, Early Firearms), `XGtE` (Xanathar's), `TCoE` (Tasha's — Artificer, Optional Class Features, Customizing Origin, Custom Lineage), `VGM` (Volo's), `MTF` (Mordenkainen's), `MPMM` (Monsters of the Multiverse), `FTD` (Fizban's), `BGG` (Bigby's), `BMT` (Book of Many Things), `EEPC` (Elemental Evil) |
| **Campaign Setting & Adventure Supplements** | `SCAG` (Sword Coast — incl. Mercenary Veteran, Faction Agent, Far Traveler, Inheritor), `DSotDQ` (Dragonlance: Shadow of the Dragon Queen — Lunar Sorcery, Kender, Squire/Knight Feats), `ERRLW` (Eberron), `VRGR` (Van Richten's Lineages & Dark Gifts), `CoS` (Curse of Strahd — Haunted One), `EGW` (Wildemount — Echo Knight, Chronurgy/Graviturgy + Dunamancy gating), `GGR` (Ravnica), `MOT` (Theros), `SCC` (Strixhaven), `AAG` (Spelljammer), `SatO` (Planescape), `WBTW` (Witchlight), `AI` (Acquisitions Inc.), `GoS` (Saltmarsh), `ToA` (Tomb of Annihilation), `BGDiA` (Descent into Avernus), `IDRotF` (Rime of the Frostmaiden) |
| **Synced Baltic & 1398 Data (`scripts/sync-campaign-data.ts`)** | Deterministic sync script importing canonical 174 pantheon entries, LT/EN descriptions, and SVG icon paths from `../baltic-gods` + localized shop equipment, currency notes, timeline events, and verbatim `Veikėjo anketa` template strings from `../dnd-zemaiciai-2` into `src/data/baltic-gods.json` and `src/data/zemaiciai-1398.ts`. |

> [!NOTE]
> **SRD vs. Non-SRD Content Strategy:** All SRD 5.1 (CC-BY-4.0) rules, spells, and features include full verbatim rules text. Every non-SRD official 5e (2014) race, subclass, background, feat, and spell includes complete `ChoiceEffect` mechanical wiring (ASIs, proficiencies, slots, action types, scaling, prerequisites, sourcebook tags, bracketed `LT (EN)` names governed by `glossary-lt.json`, and concise original mechanical summaries) so calculations, level-up, and PDF export work seamlessly across all 28 books—plus an optional custom JSON Pack Importer for table homebrew.

---

## 6. Recommended Tech Stack & Folder Structure

- **Framework:** Vite 6 + React 19 + TypeScript (strict mode) + **Zod** (schema & import validation)
- **Styling:** Tailwind CSS v4 + WCAG-verified CSS custom properties (`src/styles/baltic-theme.css`)
- **State & Persistence:** **Zustand** + **`idb-keyval`** (single unified IndexedDB store for drafts, saved characters, level history, and compressed portraits — zero login or backend)
- **PDF Engine (Lazy-Loaded Chunks):** `@react-pdf/renderer` (static `.ttf` fonts + path-primitive SVGs) + `pdf-lib` (versioned JSON attachment + WotC/DDB AcroForm parser) + `pdfjs-dist` (Web Worker text fallback)
- **Testing:** Vitest (unit tests for 2014 math, `ChoiceEffect` reducer, proficiency collisions, Known/Prepared/Spellbook rules, data/translation completeness, and PDF round-trip)

```text
dnd-character-creator/
├── docs/
│   └── assets/
│       └── style-reference.jpg     # Baltic Alka & twilight village palette reference
├── public/
│   └── fonts/                      # Static .ttf weights: Cinzel, Alegreya, Inter
├── scripts/
│   └── sync-campaign-data.ts       # Syncs canonical data from ../baltic-gods & ../dnd-zemaiciai-2
├── src/
│   ├── data/
│   │   ├── types.ts                # Character, LevelHistory, ChoiceEffect & Sourcebook schemas
│   │   ├── glossary-lt.json        # Canonical Lithuanian <-> English 5e mechanical dictionary
│   │   ├── races/                  # All 2014 races (with Legacy VGM/MTF <-> MPMM variant grouping)
│   │   ├── classes/                # 13 classes + all ~120 official 2014 subclasses
│   │   ├── backgrounds/            # 20 localized 1398 backgrounds + all official 2014 backgrounds
│   │   ├── spells/                 # Full 2014 spell catalog (Cantrips–Lv9) + Dunamancy tags
│   │   ├── feats/                  # All 2014 feats with prerequisites & half-feat effects
│   │   ├── equipment/              # Weapons, armor, packs, tools, firearms, magic items + 1398 aliases
│   │   ├── baltic-gods.json        # 174 synced figures (Dievas / Būtybė / Asmuo) + Christian/None
│   │   └── zemaiciai-1398.ts       # Regions, languages, 1398 timeline, alignment quiz, names, hooks
│   ├── engine/
│   │   ├── effectsReducer.ts       # Declarative ChoiceEffect aggregator
│   │   ├── calculator.ts           # Pure 2014 AC, HP, Initiative, Skills, Attacks, Encumbrance math
│   │   ├── proficiencies.ts        # PHB p. 125 duplicate skill/tool collision detector & resolver
│   │   ├── spellcasting.ts         # Known vs. Prepared vs. Wizard Spellbook + slot calculators
│   │   ├── levelUp.ts              # Level 1–20 milestone & retraining swap engine
│   │   ├── multiclass.ts           # 2014 multiclass prerequisites, reduced profs & slot combiner
│   │   ├── search.ts               # Bilingual LT/EN + ASCII diacritic-folding search utility
│   │   └── anketaFormatter.ts      # Verbatim dnd-zemaiciai-2 clipboard exporter (omitting secrets)
│   ├── store/
│   │   └── characterStore.ts       # Unified IndexedDB Zustand store (drafts, gallery, presets, i18n)
│   ├── components/
│   │   ├── layout/                 # TimberHeader, BalticFrame, Stepper, LiveStatsBar, Modals
│   │   ├── carousel/               # CardCarousel + GridToggle + InfoPopover + SVG path motifs
│   │   ├── steps/                  # 10 character creation flow step components
│   │   ├── sheet/                  # Interactive sheet, Rest/Resources, Loot, Level-Up & Progression Tree
│   │   └── pdf/                    # Lazy-loaded @react-pdf/renderer sheet + pdf-lib/pdfjs importer
│   └── styles/
│       └── baltic-theme.css        # WCAG-verified timber/parchment palette, ink borders & ornaments
└── tests/
    ├── engine/                     # Vitest suite for 2014 mechanics, collisions, casting & PDF round-trip
    └── data/                       # Automated schema, bracketed LT(EN) label & glossary integrity checks
```

---

## 7. Phased Implementation Plan (Vertical Slice First)

### Phase 1 — Scaffold, Design System, Schemas & Local Campaign Sync
- Initialize Vite + React 19 + TypeScript + Tailwind v4 + Zustand (`idb-keyval`) + Zod + Vitest in the repository root, bundling static Latin-Extended `.ttf` fonts (`Cinzel`, `Alegreya`, `Inter`).
- Author `src/data/types.ts` (`Character`, `ChoiceEffect`, `LevelHistory`), `src/data/glossary-lt.json`, and run `scripts/sync-campaign-data.ts` to import all 174 `baltic-gods` entries + SVGs and `dnd-zemaiciai-2` shop aliases, timeline milestones, and verbatim `Veikėjo anketa` format.
- Build WCAG-verified UI primitives (`InkCard`, `CardCarousel` + `GridToggle`, `InfoPopover`, PDF-safe `BalticOrnament` path registry, `LiveStatsHeader`, and non-destructive `BottomStepper`).

### Phase 2 — 2014 Rules Engine & Core 1398 Playable Dataset
- Implement and unit-test `effectsReducer.ts`, `calculator.ts`, `proficiencies.ts` (PHB duplicate resolver), `spellcasting.ts` (Known vs. Prepared vs. Wizard Spellbook), `search.ts` (diacritic-insensitive LT/EN), and `anketaFormatter.ts`.
- Populate the **Core Playable Dataset** (`PHB` + `SRD` + **Artificer** + all **7 campaign-mapped races**, **13 classes**, **20 localized 1398 backgrounds** + *Sava kilmė*, core feats, equipment + early firearms, and core spells) with automated data-schema validation tests.

### Phase 3 — End-to-End 10-Step Character Creation Flow (Playable Vertical Slice)
- Build all 10 steps end-to-end on top of the Core Dataset: Origin & Race (with Legacy/MPMM switch & Tasha ASI toggle), Class/Subclass/Unified Level, Background + Collision Resolver + Aggregated Languages, Baltic Pantheon (`Dievas`/`Būtybė`/`Asmuo` + bidirectional Domain/Patron synergy), Stats + Prerequisite-Validated Feats, 1398 Alignment Quiz/Grid, Known/Prepared/Spellbook Spells, Equipment + 1398 Currency, 7-Hook *Veikėjo anketa* (with 1398 birth-year helper, secret-notes box & compressed portrait cropper), and Name/Save/Anketa export.
- Verify the complete playable flow in the browser early before scaling content volume.

### Phase 4 — Full 28-Sourcebook Content Expansion & Integrity Suite
- Expand `src/data/` to cover all remaining official 2014 supplements (`XGtE`, `TCoE`, `VGM`, `MTF`, `MPMM`, `FTD`, `BGG`, `BMT`, `SCAG`, `DSotDQ`, `ERRLW`, `VRGR`, `CoS`, `EGW`, `GGR`, `MOT`, `SCC`, `AAG`, `SatO`, `WBTW`, `AI`, `GoS`, `ToA`, `BGDiA`, `IDRotF`, `EEPC`, `DMG`).
- Enforce automated Vitest data assertions verifying every entry has valid `ChoiceEffect` hooks, `LT Name (Original 5e Name)` formatting, `glossary-lt.json` terminology alignment, and sourcebook preset tags.

### Phase 5 — Interactive Character Sheet, Progression Tree, Level-Up & Multiclassing
- **Phase 5A:** Build `Mano veikėjai` IndexedDB gallery (`Open Sheet`, `Redaguoti vedlyje`, `Duplicate`), full Interactive Sheet (Combat, strict 2014 6-level Exhaustion & Conditions, Short/Long Rest resource recovery + Prepared Spell swapping, Equipped/Attuned inventory + post-creation custom/magic item entry), **Level 1–20 Progression Tree**, and **Guided Level-Up Modal** (per-level HP rolls/average + milestone unlocks + 1-spell/invocation/infusion retraining swaps).
- **Phase 5B:** Wire `src/engine/multiclass.ts` into the Level-Up modal (dual ability prerequisites, reduced multiclass proficiencies, combined spell slots vs. Pact Magic, non-stacking Extra Attack / Unarmored Defense).

### Phase 6 — Lazy-Loaded Vector PDF Export/Import & End-to-End Verification
- Build lazy-loaded `@react-pdf/renderer` multi-page character sheet (`1398 Kronikos` parchment + `Spausdinimui` clean ink, auto-wrapping Page 2+, Compact vs. Full Spell pages) + `pdf-lib` `character-data.v1.json` attachment.
- Build **`Importuoti iš PDF`** (Tier 1 lossless Zod-validated round-trip + duplicate-ID handler; Tier 2 WotC/D&D Beyond AcroForm & `pdfjs-dist` Review Modal).
- Run full Vitest suite, `npm run build` bundle-split check, and browser E2E verification: build both a non-caster (*Žemaitis Bajoras Fighter*) and a prepared/spellbook caster (*Perkūno Vaidila Tempest Cleric* & *Wizard*), test duplicate proficiency replacement, level up 1 → 4 with spell retraining, verify `Kopijuoti anketą` omits secrets, export PDF with `ąčęėįšųūž`, clear IndexedDB, and re-import from the PDF with 100% fidelity.

---

## 8. Key Decisions to Confirm Before Building

1. **Card Artwork Strategy:** Would you like us to generate a cohesive set of **custom Baltic ink-illustrated artworks** matching your reference picture for the hero banner and primary category cards (13 classes, core races, alignment woodcuts), or use fast **hand-inked SVG woodcut emblems** throughout?
2. **Deployment Target:** Should we pre-configure Vite (`base` path + GitHub Actions workflow) for **GitHub Pages** (`almantask.github.io/dnd-character-creator`) alongside `dnd-zemaiciai-2`?
