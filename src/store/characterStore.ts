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
  /** Animated world backdrop (embers). UI preference only; a visible pause control for WCAG 2.2.2. */
  effects: boolean;
  view: View;
  sheetId: string;
  hydrated: boolean;
  update: (patch: Partial<Character> | ((c: Character) => Partial<Character>)) => void;
  setChoice: (key: string, values: string[]) => void;
  setStep: (step: number) => void;
  setRules: (patch: Partial<RulesOptions>) => void;
  setLang: (lang: 'lt' | 'en') => void;
  setLayout: (layout: 'carousel' | 'grid') => void;
  setEffects: (effects: boolean) => void;
  setView: (view: View, sheetId?: string) => void;
  saveDraft: () => string;
  editSaved: (id: string) => void;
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
      effects: true,
      view: 'creator',
      sheetId: '',
      hydrated: false,
      update: (patch) =>
        setState((s) => {
          const p = typeof patch === 'function' ? patch(s.draft) : patch;
          return { draft: { ...s.draft, ...p, updatedAt: new Date().toISOString() } };
        }),
      setChoice: (key, values) => setState((s) => ({ draft: { ...s.draft, choices: { ...s.draft.choices, [key]: values } } })),
      setStep: (step) => setState({ step }),
      setRules: (patch) => setState((s) => ({ rules: { ...s.rules, ...patch } })),
      setLang: (lang) => setState({ lang }),
      setLayout: (layout) => setState({ layout }),
      setEffects: (effects) => setState({ effects }),
      setView: (view, sheetId = '') => setState({ view, sheetId }),
      saveDraft: () => {
        const { draft, saved } = getState();
        const stamped = { ...draft, updatedAt: new Date().toISOString() };
        const exists = saved.some((c) => c.id === draft.id);
        setState({ saved: exists ? saved.map((c) => (c.id === draft.id ? stamped : c)) : [stamped, ...saved], draft: stamped });
        return draft.id;
      },
      editSaved: (id) => {
        const c = getState().saved.find((x) => x.id === id);
        if (c) setState({ draft: structuredClone(c), step: 0, view: 'creator' });
      },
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
      reset: () => setState({ draft: newCharacter(), step: 0 }),
    }),
    {
      name: 'zemaiciai-1398-creator',
      storage: createJSONStorage(() => idbStorage),
      partialize: (s) => ({ draft: s.draft, step: s.step, saved: s.saved, rules: s.rules, lang: s.lang, layout: s.layout, effects: s.effects }),
      onRehydrateStorage: () => () => useStore.setState({ hydrated: true }),
    },
  ),
);
