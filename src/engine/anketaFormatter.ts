/**
 * Fills the campaign's verbatim "Veikėjo anketa" template (synced from dnd-zemaiciai-2).
 * The local-only secrets field is never included.
 */
import { CAMPAIGN } from '../data/zemaiciai-1398';
import type { Character } from '../data/types';
import { backgroundLabel, classLabel, deityLabel, raceLabel } from './character';

export function formatAnketa(c: Character): string {
  const homeland = [c.homeland, c.village].filter(Boolean).join(', ');
  const basic: Record<string, string> = {
    Vardas: c.name,
    'Rasė': raceLabel(c),
    'Klasė (subklasė)': classLabel(c),
    Lygis: String(c.level),
    'Kilmė (background)': backgroundLabel(c),
    'Iš kur (žemė, kaimas)': homeland,
    'Amžius (1398 m.)': c.story.age,
    'Tikėjimas': deityLabel(c),
  };
  const appearance: Record<string, string> = {
    'Išvaizda:': c.story.appearance,
    'Būdas, įpročiai:': c.story.personality,
    'Ko nori:': c.story.wants,
    'Ko bijo:': c.story.fears,
  };
  const q = CAMPAIGN.questionnaire as { basicFields: { label: string }[]; essentialsFields: string[]; appearanceFields: string[] };

  // Walk the verbatim template line by line so headings and spacing match exactly.
  return (CAMPAIGN.questionnairePlainText as string)
    .split('\n')
    .map((line) => {
      const basicField = q.basicFields.find((f) => line.startsWith(`- ${f.label}:`));
      if (basicField) return `- ${basicField.label}: ${basic[basicField.label] ?? ''}`.trimEnd();
      const hookIdx = q.essentialsFields.findIndex((f) => line.startsWith(f));
      if (hookIdx >= 0) return `${q.essentialsFields[hookIdx]} ${c.story.hooks[hookIdx] ?? ''}`.trimEnd();
      const appField = q.appearanceFields.find((f) => line.startsWith(`- ${f}`));
      if (appField) return `- ${appField} ${appearance[appField] ?? ''}`.trimEnd();
      return line;
    })
    .join('\n');
}
