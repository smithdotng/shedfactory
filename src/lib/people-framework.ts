// The People Framework, designed by Stanley Ebosie (Hugo).
// Shared by the /quiz page and the /api/quiz route, so scores are always computed the same way.

export type TypeKey = 'arch' | 'inst' | 'exec' | 'conn' | 'expl' | 'stress' | 'cust' | 'bridge';

export type PFType = {
  one: string; // "an Executor"
  sh: string; // short name for combined profiles, e.g. "Executor"
  n: string; // display name
  b: string; // bracket label
  f: number; // family index
  d: 'inward' | 'outward';
  q: string; // core question
  g: string; // gift
  s: string; // shadow
};

export const TYPES: Record<TypeKey, PFType> = {
  arch: { one: 'a Foundations Person', sh: 'Foundations', n: 'Foundations People', b: 'Architects', f: 0, d: 'inward', q: 'What structure makes this repeatable?', g: 'Designs the systems, policies and standards that let good work happen again and again.', s: 'Rigidity: building cages instead of frames.' },
  inst: { one: 'a Fundamentals Person', sh: 'Fundamentals', n: 'Fundamentals People', b: 'Instructors', f: 0, d: 'outward', q: 'Are we doing the basics right?', g: 'Instils discipline in people and keeps standards alive day to day.', s: 'Legalism: keeping the letter of a rule and missing its spirit.' },
  exec: { one: 'an Executor', sh: 'Executor', n: 'Executors', b: 'Doers', f: 1, d: 'inward', q: 'How do we get it done?', g: 'Turns plans into results and keeps work moving.', s: 'Burning people out, or confusing busyness with progress.' },
  conn: { one: 'a Connector', sh: 'Connector', n: 'Connectors', b: 'Mobilisers', f: 1, d: 'outward', q: 'Who do we need?', g: 'Pulls people and resources together around a goal.', s: 'Lots of activity that never becomes output.' },
  expl: { one: 'an Explorer', sh: 'Explorer', n: 'The Explorers', b: 'Pioneers', f: 2, d: 'outward', q: 'What else is possible?', g: 'Finds new ideas, markets and ground before anyone else.', s: 'Starting many things and finishing few.' },
  stress: { one: 'a Stress-Tester', sh: 'Stress-Tester', n: 'The Stress-Testers', b: 'Refiners', f: 2, d: 'inward', q: 'Will this survive reality?', g: 'Finds the weaknesses early, before reality does.', s: 'Cynicism: criticism with no proposal attached.' },
  cust: { one: 'a Custodian', sh: 'Custodian', n: 'Custodians', b: 'Guardians', f: 3, d: 'inward', q: 'What must not be lost?', g: 'Protects what works: values, assets and memory.', s: 'Resisting change by reflex.' },
  bridge: { one: 'a Bridge', sh: 'Bridge', n: 'Bridges', b: 'Interpreters', f: 3, d: 'outward', q: 'How do others understand this?', g: 'Translates between groups, generations and cultures.', s: 'People-pleasing, with no position of their own.' },
};
export const KEYS = Object.keys(TYPES) as TypeKey[];

export const FAMILIES = [
  { n: 'The Bedrock & Rules', b: 'The Anchors', st: 'Establish', c: '#D9C39A', opp: 2 },
  { n: 'The Builders & Scalers', b: 'The Builders', st: 'Build', c: '#8D99AE', opp: 3 },
  { n: 'The Expanders & Challengers', b: 'The Expanders', st: 'Imagine', c: '#5B78AE', opp: 0 },
  { n: 'The Preservers & Translators', b: 'The Sustainers', st: 'Sustain', c: '#B08D57', opp: 1 },
];
export const OPP_TENSION = [
  'change against order: Expanders push for the new, Bedrock protects what is settled',
  'speed against care: Builders want momentum, Preservers want it to last',
];

const P1 = 'Part 1 of 3 · What they actually do';
const P2 = 'Part 2 of 3 · Trade-offs: both options cost something';
const P3 = 'Part 3 of 3 · Honest criticism';

export type Question = { p: string; s: string; r: string; o: [TypeKey, string][] };

// s = self wording, r = rater wording ({n} = the person's name).
// The option order here is canonical: answer codes depend on it, so never reorder or remove options.
export const QUESTIONS: Question[] = [
  { p: P1, s: 'A new project lands with a tight deadline. What do you do first?', r: 'A new project lands with a tight deadline. What does {n} do first?', o: [['arch', 'Sketch the process and who does what.'], ['exec', 'Start the first task straight away. Momentum matters.'], ['stress', 'List what could go wrong before anyone commits.'], ['cust', 'Check what was done last time and what worked.']] },
  { p: P1, s: 'A new colleague joins the team. You’re most likely to…', r: 'A new colleague joins the team. {n} is most likely to…', o: [['inst', 'Walk them through how things are done here, properly.'], ['conn', 'Introduce them to the people they’ll need.'], ['expl', 'Ask what fresh ideas they bring.'], ['bridge', 'Help them read the team’s unspoken culture.']] },
  { p: P1, s: 'Your organisation is about to make a big change. You’d want to be the one who…', r: 'The organisation is about to make a big change. {n} would want to be the one who…', o: [['arch', 'Designs the new structure.'], ['conn', 'Gets the right people on board.'], ['expl', 'Pushes for the boldest version.'], ['cust', 'Protects what must survive the change.']] },
  { p: P1, s: 'A plan is presented that you think is weak. You…', r: 'A plan is presented that {n} thinks is weak. {n}…', o: [['inst', 'Points out where it falls short of the standards.'], ['exec', 'Offers to fix it by taking on parts of it.'], ['stress', 'Questions it hard until the weak spots show.'], ['bridge', 'First finds out why its author sees it differently.']] },
  { p: P1, s: 'Results have dipped for three months. Your instinct is to…', r: 'Results have dipped for three months. {n}’s instinct is to…', o: [['arch', 'Redesign the system that produced the results.'], ['exec', 'Push harder on delivery and clear the backlog.'], ['stress', 'Find the root cause before anyone changes anything.'], ['cust', 'Make sure nobody throws away what made the team good.']] },
  { p: P1, s: 'In a heated meeting, you usually…', r: 'In a heated meeting, {n} usually…', o: [['inst', 'Brings it back to the agreed rules and agenda.'], ['conn', 'Rallies people around what they agree on, to get moving.'], ['expl', 'Suggests a completely different option nobody has considered.'], ['bridge', 'Restates each side so they can hear one another.']] },
  { p: P1, s: 'With a free afternoon at work, you’d most enjoy…', r: 'With a free afternoon at work, {n} would most enjoy…', o: [['arch', 'Turning a messy process into something clean.'], ['conn', 'Catching up with people across the organisation.'], ['expl', 'Researching something new that could matter next year.'], ['cust', 'Organising records or knowledge so it’s never lost.']] },
  { p: P1, s: 'When you lead a group, you’re best at…', r: 'When {n} leads a group, {n} is best at…', o: [['inst', 'Keeping everyone disciplined and consistent.'], ['exec', 'Driving the work to completion.'], ['stress', 'Keeping everyone honest about the risks.'], ['bridge', 'Keeping everyone understood and on the same page.']] },
  { p: P1, s: 'At the end of a good week, what are you proudest of?', r: 'At the end of a good week, what is {n} proudest of?', o: [['arch', 'A process that now runs without them.'], ['exec', 'A pile of work actually finished.'], ['stress', 'A mistake caught before it cost anything.'], ['cust', 'Something valuable kept from being lost or broken.']] },
  { p: P1, s: 'People come to you most for…', r: 'People come to {n} most for…', o: [['inst', 'Straight advice on doing things the right way.'], ['conn', 'An introduction to someone who can help.'], ['expl', 'New ideas and possibilities.'], ['bridge', 'Help understanding someone else’s side.']] },
  { p: P1, s: 'What frustrates you most in a team?', r: 'What frustrates {n} most in a team?', o: [['arch', 'Everyone doing the same task a different way.'], ['conn', 'People working in silos who never talk.'], ['expl', '“We’ve always done it this way.”'], ['cust', 'Good traditions thrown away for the sake of novelty.']] },
  { p: P1, s: 'The compliment that means most to you is…', r: 'The compliment that fits {n} best is…', o: [['inst', '“You always do things properly.”'], ['exec', '“You get things done.”'], ['stress', '“You saved us from a big mistake.”'], ['bridge', '“You make people feel understood.”']] },
  { p: P2, s: 'Which would you rather do?', r: 'Which would {n} rather do?', o: [['exec', 'Ship something imperfect today.'], ['stress', 'Hold it back until the flaws are fixed.']] },
  { p: P2, s: 'Which would you rather do?', r: 'Which would {n} rather do?', o: [['expl', 'Try a new approach that might fail.'], ['cust', 'Stick with a proven approach that might be outdated.']] },
  { p: P2, s: 'Which would you rather have?', r: 'Which would {n} rather have?', o: [['arch', 'A clear system, even if some find it rigid.'], ['conn', 'Strong relationships, even if things get a bit messy.']] },
  { p: P2, s: 'Which would you rather do?', r: 'Which would {n} rather do?', o: [['inst', 'Hold the line on a rule, even if someone gets upset.'], ['bridge', 'Bend a little to keep people together.']] },
  { p: P2, s: 'Which would you rather do?', r: 'Which would {n} rather do?', o: [['exec', 'Move fast and fix things later.'], ['cust', 'Move carefully so nothing important breaks.']] },
  { p: P2, s: 'Which would you rather do?', r: 'Which would {n} rather do?', o: [['expl', 'Keep options open and keep exploring.'], ['arch', 'Lock in a structure and commit to it.']] },
  { p: P2, s: 'Which would you rather do?', r: 'Which would {n} rather do?', o: [['stress', 'Raise a hard objection, even if it costs goodwill.'], ['conn', 'Keep goodwill and momentum, even with doubts.']] },
  { p: P2, s: 'Which would you rather do?', r: 'Which would {n} rather do?', o: [['inst', 'Have everyone follow the same process.'], ['bridge', 'Let each group work its own way, and translate between them.']] },
  { p: P3, s: 'Which of these have people actually said about you?', r: 'Which of these would people most fairly say about {n}?', o: [['arch', 'Too rigid.'], ['exec', 'Pushes people too hard.'], ['expl', 'Starts things and doesn’t finish them.'], ['cust', 'Resists change.']] },
  { p: P3, s: 'And which of these?', r: 'And which of these?', o: [['inst', 'Too strict about rules.'], ['conn', 'Lots of activity, not much output.'], ['stress', 'Too negative.'], ['bridge', 'Won’t take a clear position.']] },
];

const MAX = Object.fromEntries(KEYS.map((k) => [k, 0])) as Record<TypeKey, number>;
QUESTIONS.forEach((q) => q.o.forEach(([k]) => (MAX[k] += 2)));

export type Scores = Record<TypeKey, number>;

export function validAnswers(idx: unknown): idx is number[] {
  return Array.isArray(idx) && idx.length === QUESTIONS.length && idx.every((a, j) => Number.isInteger(a) && a >= 0 && a < QUESTIONS[j].o.length);
}

/** Percentage (0–100) of the points each type could earn. */
export function score(idx: number[]): Scores {
  const sc = Object.fromEntries(KEYS.map((k) => [k, 0])) as Scores;
  idx.forEach((a, j) => (sc[QUESTIONS[j].o[a][0]] += 2));
  return Object.fromEntries(KEYS.map((k) => [k, Math.round((sc[k] / MAX[k]) * 100)])) as Scores;
}
export const rank = (pc: Scores) => [...KEYS].sort((a, b) => pc[b] - pc[a]);

export function clarity(pc: Scores) {
  const o = rank(pc);
  const gap = pc[o[0]] - pc[o[1]];
  return { gap, level: gap >= 15 ? 'clear' : gap >= 6 ? 'fairly clear' : 'blend' } as const;
}

/** Does the criticism the person admits to (part 3) sit in their primary family? */
export function consistent(idx: number[], primary: TypeKey) {
  return [20, 21].some((j) => TYPES[QUESTIONS[j].o[idx[j]][0]].f === TYPES[primary].f);
}

export function compareViews(self: Scores, peers: Scores[]) {
  const avg = Object.fromEntries(KEYS.map((k) => [k, Math.round(peers.reduce((t, x) => t + x[k], 0) / peers.length)])) as Scores;
  const so = rank(self), po = rank(avg);
  const agreement = so[0] === po[0] ? 'strong' : TYPES[so[0]].f === TYPES[po[0]].f || po.slice(0, 2).includes(so[0]) ? 'partial' : 'low';
  const gaps = KEYS.map((k) => ({ k, d: avg[k] - self[k] })).filter((x) => Math.abs(x.d) >= 20).sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
  return { avg, selfTop: so[0], peerTop: po[0], peerSecond: po[1], agreement, gaps } as const;
}

// Answer codes: 2 bits per answer + a self/peer flag, Crockford base32, plus a check character.
const A32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const check = (s: string) => A32[[...s].reduce((t, c, j) => t + A32.indexOf(c) * (j + 1), 0) % 32];

export function encode(idx: number[], peer: boolean) {
  let v = BigInt(peer ? 1 : 0);
  idx.forEach((a) => (v = (v << BigInt(2)) | BigInt(a)));
  let s = '';
  for (let k = 0; k < 9; k++) {
    s = A32[Number(v & BigInt(31))] + s;
    v >>= BigInt(5);
  }
  return `PF-${peer ? 'P' : 'S'}-${s.slice(0, 5)}-${s.slice(5)}${check(s)}`;
}

export function decode(code: unknown): { peer: boolean; idx: number[] } | null {
  const m = String(code ?? '').toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1').match(/^PF([SP])([0-9A-Z]{10})$/);
  if (!m) return null;
  const s = m[2].slice(0, 9);
  if ([...s].some((c) => A32.indexOf(c) < 0) || check(s) !== m[2][9]) return null;
  let v = BigInt(0);
  for (const c of s) v = (v << BigInt(5)) | BigInt(A32.indexOf(c));
  const idx: number[] = [];
  for (let j = QUESTIONS.length - 1; j >= 0; j--) {
    idx[j] = Number(v & BigInt(3));
    v >>= BigInt(2);
  }
  const peer = Number(v & BigInt(1)) === 1;
  if (peer !== (m[1] === 'P') || !validAnswers(idx)) return null;
  return { peer, idx };
}
