import { useRef } from 'react';
import { compressPortrait } from '../../engine/portrait';
import { AGE_MILESTONES, CAMPAIGN, SECRET_WARNING } from '../../data/zemaiciai-1398';
import { useStore } from '../../store/characterStore';
import { Icon, Panel, StepHeading } from '../ui';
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
  const fileRef = useRef<HTMLInputElement>(null);
  const story = draft.story;
  const setStory = (patch: Partial<typeof story>) => update({ story: { ...story, ...patch } });
  const setHook = (i: number, value: string) => setStory({ hooks: story.hooks.map((h, j) => (j === i ? value : h)) });
  const age = parseInt(story.age, 10);
  const birth = Number.isFinite(age) ? 1398 - age : null;
  const filledHooks = story.hooks.filter((h) => h.trim()).length;

  return (
    <div className="space-y-5">
      <StepHeading title={t('9. Žemaitijos 1398 istorija', '9. Samogitia 1398 Story')} subtitle={CAMPAIGN.questionnaire && t('Šie septyni dalykai būtini prieš pirmą sesiją – iš jų pinsiu jūsų istorijas.', 'These seven things are required before the first session – I will weave your stories from them.')}>
        <span className={`pill num ${filledHooks === REQS.length ? 'pill-moss' : 'pill-amber'}`}>
          {t('Užpildyta', 'Filled')}: {filledHooks}/{REQS.length}
        </span>
      </StepHeading>

      <div className="ink-card p-4 !border-crimson border-l-8">
        <p className="display text-lg text-crimson">{t('Svarbu', 'Important')}</p>
        <p className="font-semibold">{t('„', '“')}{ct(SECRET_WARNING)}{t('“', '”')}</p>
        <p className="text-sm text-bark mt-1">{t('Asmeninėms paslaptims naudokite atskirą laukelį apačioje — jis niekada nepatenka į „Kopijuoti anketą“.', 'Use the separate field at the bottom for personal secrets — it never goes into “Copy questionnaire”.')}</p>
      </div>

      {REQS.map((r, i) => {
        const filled = !!story.hooks[i]?.trim();
        const ideas = chipsFrom(r.description);
        return (
          <Panel
            key={r.number}
            title={`${r.number}. ${r.title}`}
            aside={filled ? <span className="pill pill-moss">✓ {t('Užpildyta', 'Filled')}</span> : <span className="pill pill-src">{t('Liko užpildyti', 'To fill in')}</span>}
          >
            <p className="text-sm text-bark mb-2.5">{r.description}</p>
            {r.number === 4 && (
              <p className="text-xs text-bark italic mb-2">{t('Šį punktą galite užpildyti vėliau, kai susitarsite su kitais žaidėjais. Veikėją išsaugoti galima ir be jo.', 'You can fill this in later, once you have talked with the other players. The character can be saved without it.')}</p>
            )}
            <textarea
              className="field"
              aria-label={FIELDS[i]}
              placeholder={t('Parašykite kelis sakinius arba spustelėkite idėją apačioje…', 'Write a few sentences or click an idea below…')}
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

      <Panel title={t('Išvaizda, būdas ir amžius', 'Appearance, personality and age')}>
        <div className="grid md:grid-cols-2 gap-4">
          <label className="block">
            <span className="label">{t('Amžius (1398 m.)', 'Age (in 1398)')}</span>
            <input className="field mt-1 num" inputMode="numeric" value={story.age} onChange={(e) => setStory({ age: e.target.value })} placeholder={t('pvz. 24', 'e.g. 24')} />
            {birth && birth > 1200 && (
              <div className="inset-scroll p-2.5 mt-2 text-sm">
                <div>{t('Gimė apie', 'Born around')} <b className="num">{birth}</b></div>
                <ul className="mt-1 space-y-0.5">
                  {AGE_MILESTONES.map((m) => (
                    <li key={m.year}><b className="num">{m.year}:</b> {m.label} — {m.year < birth ? t('dar negimęs', 'not yet born') : t(`${m.year - birth} m.`, `age ${m.year - birth}`)}</li>
                  ))}
                </ul>
              </div>
            )}
          </label>
          <div>
            <span className="label">{t('Portretas', 'Portrait')}</span>
            <div className="flex items-center gap-3.5 mt-1.5">
              {draft.portrait ? (
                <img src={draft.portrait} alt={t('Veikėjo portretas', 'Character portrait')} className="w-24 h-24 rounded-lg border-2 border-ink-line object-cover shrink-0" />
              ) : (
                <div className="w-24 h-24 rounded-lg border-2 border-dashed border-bark/70 bg-scroll/60 grid place-items-center text-bark text-xs shrink-0">{t('nėra', 'none')}</div>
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

      <Panel title={t('🔒 Paslaptys ir asmeniniai užrašai', '🔒 Secrets and private notes')}>
        <p className="text-sm text-bark mb-2">{t('Saugoma tik šioje naršyklėje. Niekada neįtraukiama į „Kopijuoti anketą“.', 'Stored only in this browser. Never included in “Copy questionnaire”.')}</p>
        <textarea className="field" value={story.secrets} onChange={(e) => setStory({ secrets: e.target.value })} aria-label={t('Paslaptys ir asmeniniai užrašai', 'Secrets and private notes')} />
      </Panel>
    </div>
  );
}
