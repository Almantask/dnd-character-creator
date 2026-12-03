/**
 * Deterministic sync of canonical campaign data from the sibling repositories:
 *   ../baltic-gods       → src/data/baltic-gods.json
 *   ../dnd-zemaiciai-2   → src/data/zemaiciai-1398.generated.json
 *
 * Run with `npm run sync`. Output is sorted and stable so diffs stay reviewable.
 * Override locations with BALTIC_GODS_DIR / ZEMAICIAI_DIR.
 */
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const godsDir = resolve(process.env.BALTIC_GODS_DIR ?? join(root, '..', 'baltic-gods'));
const zemDir = resolve(process.env.ZEMAICIAI_DIR ?? join(root, '..', 'dnd-zemaiciai-2'));

const load = async <T = Record<string, unknown>>(file: string): Promise<T> =>
  (await import(pathToFileURL(file).href)) as T;

type Lang = 'en' | 'lt' | 'lv';
interface DeityMetaLike {
  slug: string;
  name: string;
  domain: 'God' | 'Creature' | 'Person';
  epithet: Record<Lang, string>;
  summary: Record<Lang, string>;
  altNames: Record<Lang, string>;
  keywords: string[];
  accent: string;
}

async function syncGods() {
  if (!existsSync(godsDir)) throw new Error(`baltic-gods not found at ${godsDir}`);
  const metaMod = await load<Record<string, DeityMetaLike>>(join(godsDir, 'src/content/deities/meta.ts'));
  const visuals = await load<{
    MAJOR_DEITY_SLUGS: Set<string>;
    getDeityMotif: (d: DeityMetaLike) => string;
  }>(join(godsDir, 'src/lib/deity-visuals.ts'));

  const entries = Object.values(metaMod)
    .filter((m): m is DeityMetaLike => !!m && typeof m === 'object' && 'slug' in m && 'domain' in m)
    .map((m) => ({
      slug: m.slug,
      name: m.name,
      role: m.domain,
      major: visuals.MAJOR_DEITY_SLUGS.has(m.slug),
      epithet: { lt: m.epithet.lt ?? m.epithet.en, en: m.epithet.en },
      summary: { lt: m.summary.lt ?? m.summary.en, en: m.summary.en },
      altNames: m.altNames.lt ?? m.altNames.en ?? '',
      keywords: m.keywords.slice(0, 8),
      accent: m.accent,
      motif: visuals.getDeityMotif(m),
      url: `https://baltic-gods.lt/pantheon/${m.slug}`,
    }));

  const unique = [...new Map(entries.map((e) => [e.slug, e])).values()].sort((a, b) =>
    a.name.localeCompare(b.name, 'lt'),
  );
  const counts = unique.reduce<Record<string, number>>((acc, e) => {
    acc[e.role] = (acc[e.role] ?? 0) + 1;
    return acc;
  }, {});
  writeFileSync(join(root, 'src/data/baltic-gods.json'), JSON.stringify({ counts, entries: unique }, null, 2) + '\n');
  console.log(`baltic-gods: ${unique.length} entries`, counts);
}

interface ShopItemLike {
  id: string;
  name: string;
  dndTerm?: string;
  price?: string;
  category?: string;
}

async function syncZemaiciai() {
  if (!existsSync(zemDir)) throw new Error(`dnd-zemaiciai-2 not found at ${zemDir}`);
  const dataDir = join(zemDir, 'src/data');
  const cc = await load<{ CHARACTER_CREATION_GUIDE: Record<string, unknown>; QUESTIONNAIRE_PLAIN_TEXT: string }>(
    join(dataDir, 'characterCreationData.ts'),
  );
  const timeline = await load<{ TIMELINE_ERAS: { entries: { id: string; date: string; text: string; isKeyEvent?: boolean }[] }[] }>(
    join(dataDir, 'timelineData.ts'),
  );
  const currency = await load<{ CURRENCY_DATA: unknown[] }>(join(dataDir, 'currencyData.ts'));

  // Every shop data file exports arrays of items carrying a `dndTerm` (canonical 5e name).
  const aliases: { id: string; name: string; dndTerm: string; price: string; shop: string }[] = [];
  for (const file of readdirSync(dataDir).filter((f) => /(Shop|smithy|tailor|stable|tavern).*Data\.ts$/i.test(f) || /^(smithy|tailor|stable|tavern|generalShop|magicShop)/.test(f))) {
    if (/Advisor/i.test(file)) continue;
    const mod = await load<Record<string, unknown>>(join(dataDir, file));
    for (const value of Object.values(mod)) {
      if (!Array.isArray(value)) continue;
      for (const item of value as ShopItemLike[]) {
        if (item && typeof item === 'object' && item.dndTerm && item.name) {
          aliases.push({ id: item.id, name: item.name, dndTerm: item.dndTerm, price: item.price ?? '', shop: file.replace(/Data\.ts$/, '') });
        }
      }
    }
  }
  aliases.sort((a, b) => a.shop.localeCompare(b.shop) || a.id.localeCompare(b.id));

  const guide = cc.CHARACTER_CREATION_GUIDE as Record<string, unknown>;
  const out = {
    rules: guide.rules,
    requirements: guide.requirements,
    races: guide.races,
    classes: guide.classes,
    backgrounds: guide.backgrounds,
    customBackgroundNote: guide.customBackgroundNote,
    languagesNative: guide.languagesNative,
    languages: guide.languages,
    questionnaire: guide.questionnaire,
    questionnairePlainText: cc.QUESTIONNAIRE_PLAIN_TEXT,
    timeline: timeline.TIMELINE_ERAS.flatMap((era) =>
      era.entries.map((e) => ({ id: e.id, date: e.date, text: e.text, key: !!e.isKeyEvent })),
    ),
    currency: currency.CURRENCY_DATA,
    shopAliases: aliases,
  };
  writeFileSync(join(root, 'src/data/zemaiciai-1398.generated.json'), JSON.stringify(out, null, 2) + '\n');
  console.log(`dnd-zemaiciai-2: ${(guide.backgrounds as unknown[]).length} backgrounds, ${out.timeline.length} timeline events, ${aliases.length} shop aliases`);
}

await syncGods();
await syncZemaiciai();
