/**
 * Unified IndexedDB store (idb-keyval + zustand persist): active draft, saved gallery,
 * rules/sourcebook options and UI preferences. No login, no backend.
 */
import { del, get, set } from 'idb-keyval';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { DEFAULT_RULES, type RulesOptions } from '../data/sourcebooks';
import type { Character } from '../data/types';
import { newCharacter, uid } from '../engine/character';
import { setCurrentLang } from '../i18n';

const idbStorage: StateStorage = {
  getItem: async (name) => (await get<string>(name)) ?? null,
  setItem: async (name, value) => set(name, value),
  removeItem: async (name) => del(name),
};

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
  duplicate: (id: string) => void;
  remove: (id: string) => void;
  importCharacter: (c: Character, mode: 'update' | 'copy') => void;
  reset: () => void;
}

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
        const stamped = { ...draft, updatedAt: new Date().toISOString() };
        const exists = saved.some((c) => c.id === draft.id);
        setState({
          saved: exists ? saved.map((c) => (c.id === draft.id ? stamped : c)) : [stamped, ...saved],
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
      duplicate: (id) => {
        const c = getState().saved.find((x) => x.id === id);
        if (!c) return;
        const now = new Date().toISOString();
        const copy = { ...structuredClone(c), id: uid(), name: `${c.name || 'Bevardis'} (kopija)`, createdAt: now, updatedAt: now };
        setState((s) => ({ saved: [copy, ...s.saved] }));
      },
      remove: (id) => setState((s) => ({ saved: s.saved.filter((c) => c.id !== id) })),
      importCharacter: (c, mode) => {
        const incoming = mode === 'copy' ? { ...c, id: uid() } : c;
        setState((s) => ({ saved: [incoming, ...s.saved.filter((x) => x.id !== incoming.id)] }));
      },
      reset: () => setState({ draft: newCharacter(), step: 0, levelUpSteps: null, levelUpBaseline: null }),
    }),
    {
      name: 'zemaiciai-1398-creator',
      storage: createJSONStorage(() => idbStorage),
      partialize: (s) => ({ draft: s.draft, step: s.step, saved: s.saved, rules: s.rules, lang: s.lang, layout: s.layout }),
      onRehydrateStorage: () => (state) => {
        setCurrentLang(state?.lang ?? 'lt');
        useStore.setState({ hydrated: true });
      },
    },
  ),
);
