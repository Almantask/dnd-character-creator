import { newCharacter } from '../src/engine/character';
import type { Character } from '../src/data/types';

export function make(patch: Partial<Character> = {}): Character {
  return { ...newCharacter(), ...patch };
}
