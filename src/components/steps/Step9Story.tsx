import { AGE_MILESTONES, CAMPAIGN, SECRET_WARNING } from '../../data/zemaiciai-1398';
import { useStore } from '../../store/characterStore';
import { Panel, StepHeading } from '../ui';

const REQS = CAMPAIGN.requirements as { number: number; title: string; description: string }[];
const FIELDS = (CAMPAIGN.questionnaire as { essentialsFields: string[] }).essentialsFields;

/** Inspiration chips from the campaign's own examples ("…, …, …"). */
function chipsFrom(text: string): string[] {
  return text
    .replace(/[„“”"]/g, '')
    .replace(/…$/, '')
    .split(/,\s+|\.\s+|;\s+/)
    .map((s) => s.trim().replace(/[.:]$/, ''))
    .filter((s) => s.length > 3 && s.length < 70);
}

/** Client-side square crop + resize to ≤512px WebP (JPEG fallback) to keep IndexedDB and PDFs small. */
export async function compressPortrait(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const size = Math.min(512, side);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
  const webp = canvas.toDataURL('image/webp', 0.8);
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.82);
}

export function Step9Story() {
  const draft = useStore((s) => s.draft);
  const update = useStore((s) => s.update);
  const story = draft.story;
  const setStory = (patch: Partial<typeof story>) => update({ story: { ...story, ...patch } });
  const setHook = (i: number, value: string) => setStory({ hooks: story.hooks.map((h, j) => (j === i ? value : h)) });
  const age = parseInt(story.age, 10);
  const birth = Number.isFinite(age) ? 1398 - age : null;

  return (
    <div className="space-y-5">
      <StepHeading title="9. Žemaitijos 1398 istorija" subtitle={CAMPAIGN.questionnaire && 'Šie septyni dalykai būtini prieš pirmą sesiją – iš jų pinsiu jūsų istorijas.'} />

      <div className="ink-card p-4 !border-crimson border-l-8">
        <p className="display text-lg text-crimson">Svarbu</p>
        <p className="font-semibold">„{SECRET_WARNING}“</p>
        <p className="text-sm text-bark mt-1">Asmeninėms paslaptims naudokite atskirą laukelį apačioje — jis niekada nepatenka į „Kopijuoti anketą“.</p>
      </div>

      {REQS.map((r, i) => (
        <Panel key={r.number} title={`${r.number}. ${r.title}`}>
          <p className="text-sm italic text-bark mb-2">{r.description}</p>
          <div className="flex flex-wrap gap-1 mb-2">
            {chipsFrom(r.description).map((c) => (
              <button key={c} type="button" className="chip !text-xs" onClick={() => setHook(i, story.hooks[i] ? `${story.hooks[i]}; ${c}` : c)}>+ {c}</button>
            ))}
          </div>
          <textarea className="field" aria-label={FIELDS[i]} value={story.hooks[i] ?? ''} onChange={(e) => setHook(i, e.target.value)} />
        </Panel>
      ))}

      <Panel title="Išvaizda, būdas ir amžius">
        <div className="grid md:grid-cols-2 gap-4">
          <label className="block">
            <span className="label">Amžius (1398 m.)</span>
            <input className="field mt-1" inputMode="numeric" value={story.age} onChange={(e) => setStory({ age: e.target.value })} placeholder="pvz. 24" />
            {birth && birth > 1200 && (
              <div className="inset-scroll p-2 mt-2 text-sm">
                <div>Gimė apie <b>{birth} m.</b></div>
                <ul className="mt-1">
                  {AGE_MILESTONES.map((m) => (
                    <li key={m.year}>{m.year}: {m.label} — {m.year < birth ? 'dar negimęs' : `${m.year - birth} m.`}</li>
                  ))}
                </ul>
              </div>
            )}
          </label>
          <div>
            <span className="label">Portretas</span>
            <div className="flex items-center gap-3 mt-1">
              {draft.portrait ? <img src={draft.portrait} alt="Veikėjo portretas" className="w-24 h-24 rounded border-2 border-ink-line object-cover" /> : <div className="w-24 h-24 rounded border-2 border-dashed border-bark grid place-items-center text-bark text-xs">nėra</div>}
              <div className="flex flex-col gap-2">
                <input type="file" accept="image/*" aria-label="Įkelti portretą" className="ui text-sm" onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) update({ portrait: await compressPortrait(f) });
                }} />
                {draft.portrait && <button type="button" className="btn btn-ghost !min-h-0 text-crimson" onClick={() => update({ portrait: '' })}>Pašalinti</button>}
                <span className="text-xs text-bark">Sumažinama iki 512×512 (≈50–80 KB).</span>
              </div>
            </div>
          </div>
          {([['appearance', 'Išvaizda'], ['personality', 'Būdas, įpročiai'], ['wants', 'Ko nori'], ['fears', 'Ko bijo']] as const).map(([k, label]) => (
            <label key={k} className="block">
              <span className="label">{label}</span>
              <textarea className="field mt-1" value={story[k]} onChange={(e) => setStory({ [k]: e.target.value })} />
            </label>
          ))}
        </div>
      </Panel>

      <Panel title="🔒 Paslaptys ir asmeniniai užrašai">
        <p className="text-sm text-bark mb-2">Saugoma tik šioje naršyklėje. Niekada neįtraukiama į „Kopijuoti anketą“.</p>
        <textarea className="field" value={story.secrets} onChange={(e) => setStory({ secrets: e.target.value })} aria-label="Paslaptys ir asmeniniai užrašai" />
      </Panel>
    </div>
  );
}
