import { useRef } from 'react';
import { compressPortrait } from '../../engine/portrait';
import { AGE_MILESTONES, CAMPAIGN, SECRET_WARNING } from '../../data/zemaiciai-1398';
import { RACE_BY_ID, raceAgePresets } from '../../data/races';
import { parseStoryTraits, TRAIT_LIMIT, traitConfigForHook } from '../../data/storyTraits';
import { useStore } from '../../store/characterStore';
import { Art, Icon, Panel, StepHeading, useLabel } from '../ui';
import { StoryTraitPicker } from './StoryTraitPicker';
import { OPTIONAL_STORY_HOOKS } from './registry';
import { StepGuide } from './shared';
import { t } from '../../i18n';
import { ct } from '../../data/localize';

const REQS = CAMPAIGN.requirements as { number: number; title: string; description: string }[];
const FIELDS = (CAMPAIGN.questionnaire as { essentialsFields: string[] }).essentialsFields;

/** Inspiration chips from the campaign's own examples ("…, …, …"). */
export function chipsFrom(text: string): string[] {
  let body = text.replace(/[„“”"]/g, '').replace(/…$/, '').trim();
  // "Habits you are known by: talks to…, never eats…" — the examples come after the colon.
  if (body.includes(':')) body = body.slice(body.lastIndexOf(':') + 1);
  // Drop a trailing relative clause ("…, kuris gyvena…" / "… who lives…") so it does not become its own chip.
  body = body.replace(/,?\s+(kuris|kuri|kurie|kurios|who|which)\b.*$/i, '');
  return body
    .split(/,\s+|\.\s+|;\s+|\?\s+/)
    .map((s) => s.trim().replace(/[.:]$/, ''))
    .filter((s) => s.length > 3 && s.length < 70)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1));
}

/** Client-side square crop + resize to ≤512px WebP (JPEG fallback) to keep IndexedDB and PDFs small. */
export function Step9Story() {
  const draft = useStore((s) => s.draft);
  const update = useStore((s) => s.update);
  const L = useLabel();
  const fileRef = useRef<HTMLInputElement>(null);
  const story = draft.story;
  const setStory = (patch: Partial<typeof story>) => update({ story: { ...story, ...patch } });
  const setHook = (i: number, value: string) => setStory({ hooks: story.hooks.map((h, j) => (j === i ? value : h)) });
  const race = RACE_BY_ID[draft.raceId] ?? RACE_BY_ID.human;
  const agePresets = raceAgePresets(race.id);
  const age = parseInt(story.age, 10);
  const birth = Number.isFinite(age) && age > 0 ? 1398 - age : null;
  const isHookDone = (i: number) => {
    const cfg = traitConfigForHook(i);
    if (cfg) return parseStoryTraits(story.hooks[i], cfg.options).length >= TRAIT_LIMIT;
    return !!story.hooks[i]?.trim();
  };
  const requiredTotal = REQS.length - OPTIONAL_STORY_HOOKS.size;
  const filledRequired = REQS.filter((_, i) => !OPTIONAL_STORY_HOOKS.has(i) && isHookDone(i)).length;
  const filledOptional = REQS.filter((_, i) => OPTIONAL_STORY_HOOKS.has(i) && isHookDone(i)).length;

  return (
    <div className="space-y-5">
      <StepHeading scene="story" title={t('9. Žemaitijos 1398 istorija', '9. Samogitia 1398 Story')} subtitle={CAMPAIGN.questionnaire && t('Šeši pagrindiniai punktai prieš pirmą sesiją (ir neprivaloma idėja apie dievus) – iš jų pinsiu jūsų istorijas.', 'Six core prompts before the first session (plus an optional idea about the gods) – I will weave your stories from them.')}>
        <span className={`pill num ${filledRequired === requiredTotal ? 'pill-moss' : 'pill-amber'}`}>
          {t('Užpildyta', 'Filled')}: {filledRequired}/{requiredTotal}{filledOptional > 0 ? ` (+${filledOptional})` : ''}
        </span>
      </StepHeading>

      <StepGuide
        character={t(
          'Paverčia skaičių lentelę gyvu žmogumi, įaugusiu į 1398 m. Žemaitiją — su praradimais, artimaisiais, ryšiu su bendražygiais, įpročiais ir stiprybėmis, kuriuos visi pajus jau pirmoje sesijoje.',
          'Turns a stat block into a living person rooted in 1398 Samogitia — with losses, loved ones, party bonds, quirks, and strengths that come alive from session one.',
        )}
        gameplay={t(
          'Šie atsakymai tampa vedėjo gijomis tavo asmeniniams siužetams, įkeliami į veikėjo anketą ir suteikia aiškių progų pelnyti Įkvėpimą. Tik asmeninės paslaptys apačioje lieka tik tau ir vedėjui.',
          'These answers give the GM plot threads to weave around your character, populate your campaign questionnaire, and create clear hooks for earning Inspiration. Only the private Secrets box stays strictly between you and the GM.',
        )}
        note={t(
          '3 punktas („Klausimas apie dievus“) yra neprivalomas — tai tik viena užuomina iš daugelio dalykų, kuriuos gali pridėti prie savo istorijos, jei tai tinka tavo veikėjui.',
          'Prompt 3 (“Question about the gods”) is optional — it is just a hint of one of many things you can add to your backstory if it fits your character.',
        )}
      />

      <div className="ink-card p-4 !border-crimson border-l-8">
        <p className="display text-lg text-crimson">{t('Svarbu', 'Important')}</p>
        <p className="font-semibold">{t('„', '“')}{ct(SECRET_WARNING)}{t('“', '”')}</p>
        <p className="text-sm text-bark mt-1">{t('Asmeninėms paslaptims naudokite atskirą laukelį apačioje — jis niekada nepatenka į „Kopijuoti anketą“.', 'Use the separate field at the bottom for personal secrets — it never goes into “Copy questionnaire”.')}</p>
      </div>

      {REQS.map((r, i) => {
        const traitCfg = traitConfigForHook(i);
        if (traitCfg) {
          const pickedCount = parseStoryTraits(story.hooks[i], traitCfg.options).length;
          const done = pickedCount >= TRAIT_LIMIT;
          const lead = traitCfg.kind === 'quirk'
            ? t('Įpročiai, iš kurių veikėją atpažįsta — pasirinkite 2 iš 20 variantų arba įrašykite savo.', 'Habits the character is known by — pick 2 of 20 options or write your own.')
            : t('Kuo veikėjas tikrai stiprus, ne tik kovoje — pasirinkite 2 iš 20 variantų arba įrašykite savo.', 'What the character is truly good at, not only in combat — pick 2 of 20 options or write your own.');
          return (
            <Panel
              key={r.number}
              art={<Art kind="story" id={String(i)} className="art-title" />}
              title={`${r.number}. ${r.title}`}
              aside={
                <span className={`pill num ${done ? 'pill-moss' : pickedCount > 0 ? 'pill-amber' : 'pill-src'}`}>
                  {done ? '✓ ' : ''}{Math.min(pickedCount, TRAIT_LIMIT)}/{TRAIT_LIMIT}
                </span>
              }
            >
              <p className="text-sm text-bark mb-3">{lead}</p>
              <StoryTraitPicker
                kind={traitCfg.kind}
                options={traitCfg.options}
                categories={traitCfg.categories}
                value={story.hooks[i] ?? ''}
                onChange={(v) => setHook(i, v)}
              />
            </Panel>
          );
        }

        const filled = !!story.hooks[i]?.trim();
        const optional = OPTIONAL_STORY_HOOKS.has(i);
        const ideas = chipsFrom(r.description);
        return (
          <Panel
            key={r.number}
            art={<Art kind="story" id={String(i)} className="art-title" />}
            title={`${r.number}. ${r.title}`}
            aside={
              filled
                ? <span className="pill pill-moss">✓ {t('Užpildyta', 'Filled')}</span>
                : optional
                  ? <span className="pill pill-indigo">{t('Neprivaloma', 'Optional')}</span>
                  : <span className="pill pill-src">{t('Liko užpildyti', 'To fill in')}</span>
            }
          >
            <p className="text-sm text-bark mb-2.5">{r.description}</p>
            {optional && (
              <p className="text-xs text-bark italic mb-2">
                {t(
                  'Neprivaloma — tai tik viena užuomina iš daugelio dalykų, kuriuos gali pridėti prie savo istorijos. Jei tavo veikėjui tai neaktualu, gali drąsiai palikti tuščią arba čia įrašyti bet kokią kitą svarbią istorijos detalę.',
                  'Optional — this is just a hint of one of many things you can add to your backstory. If it does not fit your character, feel free to leave it blank or jot down any other backstory detail you want to explore.',
                )}
              </p>
            )}
            {r.number === 4 && (
              <p className="text-xs text-bark italic mb-2">{t('Šį punktą galite užpildyti vėliau, kai susitarsite su kitais žaidėjais. Veikėją išsaugoti galima ir be jo.', 'You can fill this in later, once you have talked with the other players. The character can be saved without it.')}</p>
            )}
            <textarea
              className="field"
              aria-label={FIELDS[i]}
              placeholder={
                optional
                  ? t('Neprivaloma — parašykite kelis sakinius, jei tinka veikėjui, arba palikite tuščią…', 'Optional — write a few sentences if it fits your character, or leave blank…')
                  : t('Parašykite kelis sakinius arba spustelėkite idėją apačioje…', 'Write a few sentences or click an idea below…')
              }
              value={story.hooks[i] ?? ''}
              onChange={(e) => setHook(i, e.target.value)}
            />
            {ideas.length > 0 && (
              <div className="mt-2.5">
                <span className="ui text-xs text-bark block mb-1.5">{t('Idėjos (spustelėkite, kad įterptumėte į tekstą)', 'Ideas (click to insert into the text)')}:</span>
                <div className="flex flex-wrap gap-1.5">
                  {ideas.map((c) => (
                    <button key={c} type="button" className="chip !text-xs !min-h-[2rem]" onClick={() => setHook(i, story.hooks[i] ? `${story.hooks[i]}; ${c}` : c)}>+ {c}</button>
                  ))}
                </div>
              </div>
            )}
          </Panel>
        );
      })}

      <Panel art={<Art kind="story" id="look" className="art-title" />} title={t('Išvaizda, būdas ir amžius', 'Appearance, personality and age')}>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block">
              <span className="label">{t('Amžius (1398 m.)', 'Age (in 1398)')}</span>
              <input
                className="field mt-1 num"
                inputMode="numeric"
                value={story.age}
                onChange={(e) => setStory({ age: e.target.value })}
                placeholder={t(`pvz. ${race.age.suggested}`, `e.g. ${race.age.suggested}`)}
              />
            </label>
            <p className="text-xs text-bark mt-1.5">
              {L(race.name)}: {t(`suaugęs nuo ${race.age.adult} m., gyvena iki ~${race.age.max} m.`, `adult at ${race.age.adult}, lives up to ~${race.age.max}`)}
            </p>
            <div className="flex flex-wrap gap-1.5 mt-1.5" role="group" aria-label={t('Siūlomas amžius pagal rasę', 'Suggested age by race')}>
              {([
                [agePresets.young, t('Jaunas', 'Young')],
                [agePresets.typical, t('Įprastas', 'Typical')],
                [agePresets.seasoned, t('Patyręs', 'Seasoned')],
              ] as const).map(([val, lbl]) => {
                const active = story.age.trim() === String(val);
                return (
                  <button
                    key={val}
                    type="button"
                    className="chip !text-xs !min-h-[1.85rem] !px-2.5 num"
                    aria-pressed={active}
                    onClick={() => setStory({ age: String(val) })}
                  >
                    {lbl} ({val})
                  </button>
                );
              })}
            </div>
            {birth !== null && birth > 0 && (
              <div className="inset-scroll p-2.5 mt-2 text-sm">
                <div>{t('Gimė apie', 'Born around')} <b className="num">{birth}</b></div>
                <ul className="mt-1 space-y-0.5">
                  {AGE_MILESTONES.map((m) => (
                    <li key={m.year}><b className="num">{m.year}:</b> {m.label} — {m.year < birth ? t('dar negimęs', 'not yet born') : t(`${m.year - birth} m.`, `age ${m.year - birth}`)}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div>
            <span className="label">{t('Portretas', 'Portrait')}</span>
            <div className="flex items-center gap-3.5 mt-1.5">
              {draft.portrait ? (
                <img src={draft.portrait} alt={t('Veikėjo portretas', 'Character portrait')} className="w-24 h-24 rounded-lg border-2 border-ink-line object-cover shrink-0" />
              ) : (
                <div className="w-24 h-24 rounded border-2 border-dashed border-bark/70 bg-linen/60 grid place-items-center text-bark text-xs shrink-0">{t('nėra', 'none')}</div>
              )}
              <div className="flex flex-col items-start gap-2 min-w-0">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) update({ portrait: await compressPortrait(f) });
                    e.target.value = '';
                  }}
                />
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn btn-dark" onClick={() => fileRef.current?.click()}>
                    <Icon name="upload" size={16} /> {draft.portrait ? t('Keisti portretą', 'Change portrait') : t('Įkelti portretą', 'Upload portrait')}
                  </button>
                  {draft.portrait && (
                    <button type="button" className="btn btn-ghost text-crimson" onClick={() => update({ portrait: '' })}>{t('Pašalinti', 'Remove')}</button>
                  )}
                </div>
                <span className="text-xs text-bark">{t('Paveikslėlis automatiškai sumažinamas iki 1024 px, proporcijos išlieka.', 'The image is scaled down to 1024 px automatically, keeping its proportions.')}</span>
              </div>
            </div>
          </div>
          {([['appearance', t('Išvaizda', 'Appearance')], ['personality', t('Būdas, įpročiai', 'Personality, habits')], ['wants', t('Ko nori', 'Wants')], ['fears', t('Ko bijo', 'Fears')]] as const).map(([k, label]) => (
            <label key={k} className="block">
              <span className="label">{label}</span>
              <textarea className="field mt-1" value={story[k]} onChange={(e) => setStory({ [k]: e.target.value })} />
            </label>
          ))}
        </div>
      </Panel>

      <Panel art={<Art kind="story" id="secret" className="art-title" />} title={t('Paslaptys ir asmeniniai užrašai', 'Secrets and private notes')}>
        <p className="text-sm text-bark mb-2">{t('Saugoma tik šioje naršyklėje. Niekada neįtraukiama į „Kopijuoti anketą“.', 'Stored only in this browser. Never included in “Copy questionnaire”.')}</p>
        <textarea className="field" value={story.secrets} onChange={(e) => setStory({ secrets: e.target.value })} aria-label={t('Paslaptys ir asmeniniai užrašai', 'Secrets and private notes')} />
      </Panel>
    </div>
  );
}
