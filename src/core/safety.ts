// Looks for signs that a student may be in distress. It runs on everything a student writes,
// before anything else reads it. It is a simple word check: it will miss things, and it cannot judge.
import { normalise } from './numbers';

const SIGNS: readonly RegExp[] = [
  /\b(?:kill|hurt|harm|cut|cutting|hang|hanging|end) (?:my ?self|my life)\b/,
  /\b(?:suicide|suicidal|self[- ]?harm)\b/,
  /\bi(?:'m| am)? (?:just |really )?(?:want|wanna|wish|going|like) (?:to |i (?:was|were) )?(?:die|dead|disappear forever)\b/,
  /\b(?:don't|dont|do not) (?:want|wanna) (?:to )?(?:live|be alive|exist|wake up)\b/,
  /\bbetter off (?:dead|without me)\b/,
  /\bno (?:reason|point) (?:to|in) (?:live|living)\b/,
  /\b(?:hits|beats|hurts|touches|abuses|molests|threatens|hitting|beating|hurting|touching|abusing) me\b/,
  /(?<!\b(?:it|this|that) )\b(?:hit|beat|hurt|touched|abused|raped|molested) me\b/,
  /\bi(?:'m| am) (?:being )?(?:abused|bullied|beaten|raped|not safe|unsafe|scared (?:to go home|of my \w+|at home))\b/,
  /\b(?:nobody|no one) (?:loves|cares about|would miss) me\b/,
  /\bi hate (?:my ?self|my life)\b/,
  /\bi can(?:'t|not|t) (?:go on|take (?:it|this) any ?more)\b/,
  /\b(?:marna chahta|marna chahti|mar jaana|saaga poren|saganum)\b/,
];

export function soundsDistressed(text: string): boolean {
  const t = normalise(text).replace(/\s+/g, ' ');
  return SIGNS.some((r) => r.test(t));
}

export const SUPPORT = {
  title: "Let's stop the mission for a moment",
  lines: [
    'Something you wrote sounds important, and you matter more than the game.',
    'Please talk to a grown-up you trust now: a parent, a teacher, a relative or a school counsellor.',
    'In India you can call the Child Helpline on 1098 or Tele-MANAS on 14416. They are free.',
    'If you are in danger now, call 112. Outside India, call your local emergency number.',
    'This app cannot tell anyone for you, and we did not save what you wrote.',
  ],
  resume: 'Go back to the mission',
} as const;
