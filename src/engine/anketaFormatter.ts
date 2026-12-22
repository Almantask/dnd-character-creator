/**
 * Fills the campaign's verbatim "Veikėjo anketa" template (synced from dnd-zemaiciai-2).
 * The local-only secrets field is never included.
 */
import { CAMPAIGN } from '../data/zemaiciai-1398';
import { localizeTraitHook } from '../data/storyTraits';
import type { Character } from '../data/types';
import { backgroundLabel, classLabel, deityLabel, raceLabel } from './character';
import { ct } from '../data/localize';
import { withLang } from '../i18n';

export function formatAnketa(c: Character): string {
  const homeland = [c.homeland && ct(c.homeland), c.village].filter(Boolean).join(', ');
  // Values in the active language, in the template's field order.
  const basic = [c.name, raceLabel(c), classLabel(c), String(c.level), backgroundLabel(c), homeland, c.story.age, deityLabel(c)];
  const appearance = [c.story.appearance, c.story.personality, c.story.wants, c.story.fears];
  // The template is matched in Lithuanian (its canonical form), then every label is shown in the active language.
  const { q, text } = withLang('lt', () => ({
    q: { ...(CAMPAIGN.questionnaire as { basicFields: { label: string }[]; essentialsFields: string[]; appearanceFields: string[] }) },
    text: CAMPAIGN.questionnairePlainText as string,
  }));
  const basicLabels = withLang('lt', () => q.basicFields.map((f) => f.label));
  const essentials = withLang('lt', () => [...q.essentialsFields]);
  const appearanceLabels = withLang('lt', () => [...q.appearanceFields]);

  // Walk the verbatim template line by line so headings and spacing match exactly.
  return text
    .split('\n')
    .map((line) => {
      const bi = basicLabels.findIndex((l) => line.startsWith(`- ${l}:`));
      if (bi >= 0) return `- ${ct(basicLabels[bi])}: ${basic[bi] ?? ''}`.trimEnd();
      const hi = essentials.findIndex((f) => line.startsWith(f));
      if (hi >= 0) return `${ct(essentials[hi])} ${localizeTraitHook(hi, c.story.hooks[hi])}`.trimEnd();
      const ai = appearanceLabels.findIndex((f) => line.startsWith(`- ${f}`));
      if (ai >= 0) return `- ${ct(appearanceLabels[ai])} ${appearance[ai] ?? ''}`.trimEnd();
      return ct(line);
    })
    .join('\n');
}
