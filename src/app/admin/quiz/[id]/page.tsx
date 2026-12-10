import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isValidObjectId } from 'mongoose';
import { connectDB, QuizResult } from '@/lib/db';
import { decode, score, compareViews, rank, TYPES } from '@/lib/people-framework';
import QuizResultCard, { Bars } from '@/components/QuizResultCard';

// Protected by the same basic auth as /admin (see middleware matcher).
export const metadata: Metadata = { title: 'Quiz result', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

type Doc = {
  kind: string; name?: string; email?: string; phone?: string; organisation?: string; role?: string; sector?: string; country?: string;
  code?: string; answers?: number[]; peerCodes?: string[]; rateeName?: string; marketingOptIn?: boolean; emailSent?: boolean; submittedAt: Date;
};

const fmt = (d: Date) => new Date(d).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

export default async function AdminQuizResult({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  await connectDB();
  const q = (await QuizResult.findById(id).lean()) as unknown as Doc | null;
  if (!q) notFound();
  const idx = q.answers?.length ? q.answers : q.code ? decode(q.code)?.idx : undefined;

  const details: [string, string | undefined][] = q.kind === 'peer'
    ? [['Rated by', q.name], ['Person rated', q.rateeName], ['Code emailed to', q.email]]
    : [['Name', q.name], ['Email', q.email], ['Phone', q.phone], ['Organisation', q.organisation], ['Role', q.role], ['Sector', q.sector], ['Country', q.country],
       ['Workshop interest', q.marketingOptIn ? 'Yes ★' : 'No']];
  details.push(['Taken', fmt(q.submittedAt)], ['Email sent', q.emailSent ? 'Yes' : 'No'], ['Code', q.code]);

  let compare = null as null | { self: ReturnType<typeof score>; avg: ReturnType<typeof score>; peers: number; r: ReturnType<typeof compareViews> };
  if (q.kind === 'compare' && idx) {
    const peers = (q.peerCodes || []).map(decode).filter((d) => d && d.peer).map((d) => score(d!.idx));
    if (peers.length) { const self = score(idx); const r = compareViews(self, peers); compare = { self, avg: r.avg, peers: peers.length, r }; }
  }

  return (
    <section className="section" style={{ paddingTop: 140 }}>
      <div className="wrap pfq-wrap">
        <p><Link href="/admin">← Back to admin</Link></p>
        <h1 style={{ fontSize: 34, margin: '10px 0 6px' }}>
          {q.kind === 'self' ? `${q.name}: self quiz` : q.kind === 'compare' ? `${q.name}: 360 comparison` : `${q.name || 'A colleague'} rated ${q.rateeName}`}
        </h1>
        <div className="pfq-box" style={{ margin: '18px 0 26px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 11em) minmax(0, 1fr)', gap: '6px 16px' }}>
            {details.filter(([, v]) => v).map(([k, v]) => (
              <div key={k} style={{ display: 'contents' }}><span className="muted">{k}</span><span style={{ overflowWrap: 'anywhere' }}>{k === 'Email' || k === 'Code emailed to' ? <a href={`mailto:${v}`}>{v}</a> : v}</span></div>
            ))}
          </div>
        </div>

        {compare && (
          <div className="pfq-res" style={{ marginBottom: 28 }}>
            <div className="pfq-res-head">
              <small>How {compare.peers} colleague{compare.peers > 1 ? 's see' : ' sees'} {q.name}</small>
              <h2>{TYPES[compare.r.peerTop].n}</h2>
              <div className="pfq-br">({TYPES[compare.r.peerTop].b}), then {TYPES[compare.r.peerSecond].n}</div>
              <div>Their own view: <strong>{TYPES[compare.r.selfTop].n}</strong> · Agreement: <strong>{compare.r.agreement}</strong></div>
            </div>
            <div className="pfq-res-body">
              <div className="pfq-box"><h3>Blind spots</h3>{compare.r.gaps.length ? compare.r.gaps.map((x) => <p key={x.k}>{x.d > 0 ? `Others see more ${TYPES[x.k].sh} than they do (+${x.d}).` : `They see more ${TYPES[x.k].sh} in themselves than others do (${x.d}).`}</p>) : <p>No gaps of 20 points or more.</p>}</div>
              <div><h3 className="pfq-h">Self vs. colleagues</h3><p className="muted pfq-small" style={{ margin: '0 0 10px' }}>First bar: self. White bar: colleagues’ average.</p><Bars rows={rank(compare.avg).map((k) => ({ k, vals: [compare!.self[k], compare!.avg[k]] }))} /></div>
            </div>
          </div>
        )}

        {idx ? (
          <>
            {q.kind !== 'self' && <h2 style={{ fontSize: 24, margin: '0 0 14px' }}>{q.kind === 'compare' ? `${q.name}’s own self-quiz result` : `How ${q.name || 'this colleague'} sees ${q.rateeName}`}</h2>}
            <QuizResultCard idx={idx} own={false} />
            {q.kind === 'self' && q.code && <p className="muted pfq-small" style={{ marginTop: 14 }}>Public share page: <a href={`/quiz/r/${q.code}`}>/quiz/r/{q.code}</a></p>}
          </>
        ) : (
          <p className="muted">No answers were stored for this entry.</p>
        )}
      </div>
    </section>
  );
}
