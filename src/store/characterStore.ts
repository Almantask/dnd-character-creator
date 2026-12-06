/**
 * Unified IndexedDB store (idb-keyval + zustand persist): active draft, saved gallery,
 * rules/sourcebook options and UI preferences. No login, no backend.
 *
 * Saved characters live under their own keys (`zc:char:<id>`), never inside the shared
 * preferences blob, so two open tabs can no longer overwrite each other's characters.
 * Tabs keep each other in sync through a BroadcastChannel.
 */
import { del, get, keys, set } from 'idb-keyval';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { DEFAULT_RULES, type RulesOptions } from '../data/sourcebooks';
import type { Character, PlayState } from '../data/types';
import { newCharacter, uid } from '../engine/character';
import { setCurrentLang, t } from '../i18n';

const idbStorage: StateStorage = {
  getItem: async (name) => (await get<string>(name)) ?? null,
  setItem: async (name, value) => set(name, value),
  removeItem: async (name) => del(name),
};

const CHAR_PREFIX = 'zc:char:';
const charKey = (id: string) => `${CHAR_PREFIX}${id}`;

type SyncMsg = { type: 'upsert'; c: Character } | { type: 'remove'; id: string };
const channel: BroadcastChannel | null = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('zc-characters') : null;
/** True while applying another tab's change, so it is not written and echoed back. */
let applyingRemote = false;

export type View = 'creator' | 'gallery' | 'sheet';

interface State {
  draft: Character;
  step: number;
  saved: Character[];
  rules: RulesOptions;
  lang: 'lt' | 'en';
  layout: 'carousel' | 'grid';
  view: View;
  sheetId: string;
  hydrated: boolean;
  /** Active level-up step indices; when set, Next/Back only visits changed steps. */
  levelUpSteps: number[] | null;
  levelUpBaseline: Character | null;
  update: (patch: Partial<Character> | ((c: Character) => Partial<Character>)) => void;
  setChoice: (key: string, values: string[]) => void;
  setStep: (step: number) => void;
  setRules: (patch: Partial<RulesOptions>) => void;
  setLang: (lang: 'lt' | 'en') => void;
  setLayout: (layout: 'carousel' | 'grid') => void;
  setView: (view: View, sheetId?: string) => void;
  saveDraft: () => string;
  editSaved: (id: string, step?: number, levelUp?: { steps: number[]; baseline: Character }) => void;
  /** Replace a saved character in place (level-up, undo); keeps an open draft of it in step. */
  replaceSaved: (c: Character) => void;
  /** Update table-play trackers (HP, slots…) without touching `updatedAt`. */
  setPlay: (id: string, patch: PlayState | ((p: PlayState) => PlayState)) => void;
  duplicate: (id: string) => void;
  remove: (id: string) => void;
  importCharacter: (c: Character, mode: 'update' | 'copy') => void;
  reset: () => void;
}

const LANG_KEY = 'zc:lang';
const storedLang = (): 'lt' | 'en' | null => {
  try {
    const v = localStorage.getItem(LANG_KEY);
    return v === 'lt' || v === 'en' ? v : null;
  } catch {
    return null;
  }
};

export const useStore = create<State>()(
  persist(
    (setState, getState) => ({
      draft: newCharacter(),
      step: 0,
      saved: [],
      rules: DEFAULT_RULES,
      lang: 'lt',
      layout: 'carousel',
      view: 'creator',
      sheetId: '',
      hydrated: false,
      levelUpSteps: null,
      levelUpBaseline: null,
      update: (patch) =>
        setState((s) => {
          const p = typeof patch === 'function' ? patch(s.draft) : patch;
          return { draft: { ...s.draft, ...p, updatedAt: new Date().toISOString() } };
        }),
      setChoice: (key, values) => setState((s) => ({ draft: { ...s.draft, choices: { ...s.draft.choices, [key]: values } } })),
      setStep: (step) => setState({ step }),
      setRules: (patch) => setState((s) => ({ rules: { ...s.rules, ...patch } })),
      setLang: (lang) => {
        setCurrentLang(lang);
        // Kept on its own as well, so a tab writing the shared state blob cannot switch another tab's language.
        try { localStorage.setItem(LANG_KEY, lang); } catch { /* private mode */ }
        setState({ lang });
      },
      setLayout: (layout) => setState({ layout }),
      setView: (view, sheetId = '') =>
        setState(() => ({
          view,
          sheetId,
          ...(view !== 'creator' ? { levelUpSteps: null, levelUpBaseline: null } : {}),
        })),
      saveDraft: () => {
        const { draft, saved } = getState();
        const prev = saved.find((c) => c.id === draft.id);
        // Keep the newest play state: the sheet may have been used while the wizard was open.
        const stamped = { ...draft, play: prev?.play ?? draft.play, updatedAt: new Date().toISOString() };
        setState({
          saved: prev ? saved.map((c) => (c.id === draft.id ? stamped : c)) : [stamped, ...saved],
          draft: stamped,
          levelUpSteps: null,
          levelUpBaseline: null,
        });
        return draft.id;
      },
      editSaved: (id, step = 0, levelUp) => {
        const c = getState().saved.find((x) => x.id === id);
        if (c) {
          setState({
            draft: structuredClone(c),
            step,
            view: 'creator',
            levelUpSteps: levelUp?.steps.length ? levelUp.steps : null,
            levelUpBaseline: levelUp ? structuredClone(levelUp.baseline) : null,
          });
        }
      },
      replaceSaved: (c) =>
        setState((s) => ({
          saved: s.saved.map((x) => (x.id === c.id ? c : x)),
          ...(s.draft.id === c.id ? { draft: structuredClone(c) } : {}),
        })),
      setPlay: (id, patch) =>
        setState((s) => {
          const cur = s.saved.find((x) => x.id === id);
          if (!cur) return {};
          const play = typeof patch === 'function' ? patch(cur.play ?? {}) : { ...(cur.play ?? {}), ...patch };
          const next = { ...cur, play };
          return {
            saved: s.saved.map((x) => (x.id === id ? next : x)),
            ...(s.draft.id === id ? { draft: { ...s.draft, play } } : {}),
          };
        }),
      duplicate: (id) => {
        const c = getState().saved.find((x) => x.id === id);
        if (!c) return;
        const now = new Date().toISOString();
        const copy = { ...structuredClone(c), id: uid(), name: `${c.name || t('Bevardis', 'Nameless')} (${t('kopija', 'copy')})`, createdAt: now, updatedAt: now };
        setState((s) => ({ saved: [copy, ...s.saved] }));
      },
      remove: (id) => setState((s) => ({ saved: s.saved.filter((c) => c.id !== id) })),
      importCharacter: (c, mode) => {
        const incoming = mode === 'copy'
          ? { ...c, id: uid(), name: `${c.name || t('Bevardis', 'Nameless')} (${t('importuota', 'imported')})` }
          : c;
        setState((s) => ({ saved: [incoming, ...s.saved.filter((x) => x.id !== incoming.id)] }));
      },
      reset: () => setState({ draft: newCharacter(), step: 0, levelUpSteps: null, levelUpBaseline: null }),
    }),
    {
      name: 'zemaiciai-1398-creator',
      storage: createJSONStorage(() => idbStorage),
      // `saved` is deliberately NOT here: each character has its own key (see below).
      partialize: (s) => ({ draft: s.draft, step: s.step, rules: s.rules, lang: s.lang, layout: s.layout, view: s.view, sheetId: s.sheetId }),
      onRehydrateStorage: () => (state) => {
        const lang = storedLang() ?? state?.lang ?? 'lt';
        setCurrentLang(lang);
        if (state && state.lang !== lang) queueMicrotask(() => useStore.setState({ lang }));
        // Older versions kept every character inside the blob; that list (if any) is migrated.
        const legacy = state?.saved ?? [];
        void loadCharacters(legacy).then((saved) => {
          const { view, sheetId } = useStore.getState();
          const sheetMissing = view === 'sheet' && !saved.some((c) => c.id === sheetId);
          applyingRemote = true;
          useStore.setState({ saved, hydrated: true, ...(sheetMissing ? { view: 'gallery', sheetId: '' } : {}) });
          applyingRemote = false;
          if (legacy.length) {
            saved.forEach((c) => void set(charKey(c.id), c));
            // Any set() rewrites the blob through `partialize`, dropping the legacy `saved` list.
            useStore.setState({ step: useStore.getState().step });
          }
          startCharacterSync();
        });
      },
    },
  ),
);

/** Reads every `zc:char:*` key and merges in characters from the legacy blob (newest wins). */
async function loadCharacters(legacy: Character[]): Promise<Character[]> {
  const byId = new Map<string, Character>();
  try {
    const all = (await keys()).filter((k): k is string => typeof k === 'string' && k.startsWith(CHAR_PREFIX));
    const loaded = await Promise.all(all.map((k) => get<Character>(k)));
    loaded.forEach((c) => c && byId.set(c.id, c));
  } catch {
    /* IndexedDB unavailable: fall back to the legacy list */
  }
  for (const c of legacy) {
    const cur = byId.get(c.id);
    if (!cur || (c.updatedAt ?? '') > (cur.updatedAt ?? '')) byId.set(c.id, c);
  }
  return [...byId.values()].sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
}

let syncing = false;
/** Writes changed characters to their own keys and tells other tabs. */
function startCharacterSync() {
  if (syncing) return;
  syncing = true;
  useStore.subscribe((s, prev) => {
    if (s.saved === prev.saved || applyingRemote) return;
    const before = new Map(prev.saved.map((c) => [c.id, c]));
    for (const c of s.saved) {
      if (before.get(c.id) !== c) {
        void set(charKey(c.id), c);
        channel?.postMessage({ type: 'upsert', c } satisfies SyncMsg);
      }
      before.delete(c.id);
    }
    for (const id of before.keys()) {
      void del(charKey(id));
      channel?.postMessage({ type: 'remove', id } satisfies SyncMsg);
    }
  });
  channel?.addEventListener('message', (e: MessageEvent<SyncMsg>) => {
    const msg = e.data;
    applyingRemote = true;
    try {
      useStore.setState((s) => {
        if (msg.type === 'remove') return { saved: s.saved.filter((c) => c.id !== msg.id) };
        const exists = s.saved.some((c) => c.id === msg.c.id);
        return { saved: exists ? s.saved.map((c) => (c.id === msg.c.id ? msg.c : c)) : [msg.c, ...s.saved] };
      });
    } finally {
      applyingRemote = false;
    }
  });
}
