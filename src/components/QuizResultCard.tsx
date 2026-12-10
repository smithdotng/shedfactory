import type { ReactNode } from 'react';
import { TYPES, FAMILIES, OPP_TENSION, score, rank, clarity, consistent, encode, type TypeKey } from '@/lib/people-framework';

// No hooks here, so it renders both inside the quiz (client) and on /quiz/r/[code] (server).

export const famColor = (k: TypeKey) => FAMILIES[TYPES[k].f].c;

export function Bars({ rows }: { rows: { k: TypeKey; vals: number[] }[] }) {
  return (
    <div className="pfq-rows">
      {rows.map((r) => (
        <div className="pfq-row" key={r.k}>
          <span>{TYPES[r.k].n}</span>
          <div className="pfq-tracks">{r.vals.map((v, j) => <s key={j}><i style={{ width: `${v}%`, background: j ? '#F4EFE8' : famColor(r.k) }} /></s>)}</div>
          <span className="pfq-num">{r.vals.map((v) => `${v}%`).join(' / ')}</span>
        </div>
      ))}
    </div>
  );
}

export const Cta = () => (
  <div className="pfq-cta">
    <h3>Want this for your whole team?</h3>
    <p>Shedfactory can map your team, run a workshop and show you where your people are strongest and where you’re exposed.</p>
    <p>Email <a href="mailto:stanley@shedfactory.co">stanley@shedfactory.co</a> · <a href="/blog/the-people-framework">Read about the framework</a></p>
  </div>
);

/**
 * A self-quiz result. `own` = the person who just took it ("Your gift");
 * otherwise neutral wording, for a result opened from a link.
 */
export default function QuizResultCard({ idx, own, note, actions }: { idx: number[]; own: boolean; note?: ReactNode; actions?: ReactNode }) {
  const pc = score(idx), o = rank(pc), tp = TYPES[o[0]], ts = TYPES[o[1]], fam = FAMILIES[tp.f], of = FAMILIES[fam.opp];
  const c = clarity(pc), code = encode(idx, false);
  const your = own ? 'Your' : 'The';
  return (
    <div className="pfq-res">
      <div className="pfq-res-head">
        <small>{own ? 'Your primary type' : 'People Framework result · primary type'}</small>
        <h2>{tp.n}</h2>
        <div className="pfq-br">({tp.b}) · works {tp.d}</div>
        <div>Family: <strong>{fam.n}</strong> ({fam.b}) · Stage: {fam.st}</div>
      </div>
      <div className="pfq-res-body">
        {note}
        <p className="pfq-quote">“{tp.q}”</p>
        <div className="pfq-pair"><div className="pfq-box"><h3>{your} gift</h3><p>{tp.g}</p></div><div className="pfq-box"><h3>{your} shadow</h3><p>{tp.s}</p></div></div>
        <p>{own ? 'Your' : 'The'} secondary type is <strong className="pfq-hl">{ts.n} ({ts.b})</strong>, so the profile is <strong className="pfq-hl">{tp.sh}–{ts.sh}</strong>.</p>
        <div className="pfq-box"><h3>How clear is the result?</h3>
          <p>{c.level === 'clear' ? <><strong>Clear.</strong> {tp.n} leads the next type by {c.gap} points.</> : c.level === 'fairly clear' ? <><strong>Fairly clear.</strong> {tp.n} and {ts.n} are close, so read both: each may show up in different settings.</> : <><strong>A genuine blend.</strong> The top two are almost level: a {tp.sh}–{ts.sh} blend rather than one type.</>}</p>
          <p className="muted pfq-small">{consistent(idx, o[0]) ? 'Consistency check: the criticism admitted to matches this family, which usually means the answers reflect what really happens.' : 'Consistency check: the criticism admitted to belongs to a different family. The Peer view shows how others see it.'}</p>
        </div>
        <div><h3 className="pfq-h">Full profile</h3><Bars rows={o.map((k) => ({ k, vals: [pc[k]] }))} /></div>
        <div className="pfq-box"><h3>Who {own ? 'you need' : 'this type needs'} most</h3><p>The opposite family is <strong>{of.n}</strong> ({of.b}). Expect some friction, {OPP_TENSION[tp.f % 2]}, but teams work best when both are in the room.</p></div>
        {own && <div className="pfq-box"><h3>Your code, for the Peer view</h3><div className="pfq-code">{code}</div><p className="muted pfq-small">Paste this into Peer view → Compare, alongside your colleagues’ codes. It also opens this result again any time.</p></div>}
        {actions}
        <Cta />
      </div>
    </div>
  );
}
