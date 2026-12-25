// The thinking report as plain text, for a student who wants to save it or show a teacher.
import { SIGN_NAMES } from './agents/mirror';
import type { Game } from './engine';
import type { LevelDef } from './mission';

export function reportText(g: Game, level: LevelDef): string {
  const pick = (q: LevelDef['opening'], a: string) => q.choices?.find((c) => c.id === a)?.label ?? a;
  const out = [`${level.title}: thinking report`, '', 'FIRST PUZZLE', level.opening.text, `Answer: ${pick(level.opening, g.opening)}`, '', 'LAST PUZZLE', level.closing.text, `Answer: ${pick(level.closing, g.closing)}`, ''];
  const signs = g.mirror?.signs ?? [];
  if (signs.length) {
    out.push('WHAT THE MIRROR NOTICED (a simple word check, not a mark)');
    for (const s of signs) out.push(`- ${SIGN_NAMES[s.id]}: first ${s.before ? `“${s.before}”` : 'not noticed'}; last ${s.after ? `“${s.after}”` : 'not noticed'}`);
    out.push('');
  }
  for (const c of [g.chapters.chapter1, g.chapters.chapter2]) {
    if (!c) continue;
    const def = level.seats[c.seat];
    out.push(def.title.toUpperCase());
    c.attempts.forEach((a, i) => out.push(`${i + 1}. ${def.describe(a.decision)}. ${a.explanation ? `Why: ${a.explanation} ` : ''}Result: ${a.facts.join(' ')}`));
    out.push('');
  }
  if (g.lead?.choice && level.lead) {
    out.push('LEADING THE CREW', `Chose: ${level.lead.proposals.find((p) => p.id === g.lead!.choice)?.title}. Why: ${g.lead.explanation}`);
    if (g.lead.reply) out.push(`Reply to the crew: ${g.lead.reply}`);
  }
  return out.join('\n').trim() + '\n';
}
