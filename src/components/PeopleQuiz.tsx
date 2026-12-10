'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  TYPES, FAMILIES, QUESTIONS, score, rank, compareViews, encode, decode,
  type Scores,
} from '@/lib/people-framework';
import { getRecaptchaToken, loadRecaptcha } from '@/lib/recaptcha-client';
import RecaptchaNotice from './RecaptchaNotice';
import QuizResultCard, { Bars, Cta } from './QuizResultCard';
import ShareResult from './ShareResult';
import { track } from '@/lib/analytics';

const SECTORS = ['Business / private sector', 'Church / ministry', 'Education', 'Government / public sector', 'NGO / non-profit', 'Student', 'Other'];
// Bring the top of the quiz (not the page hero) into view when the step changes.
const toQuiz = () => document.querySelector('.pfq')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
const store = {
  get: (k: string) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage off */ } },
};

async function post(body: Record<string, unknown>, path = '/api/quiz', action = 'quiz') {
  let recaptchaToken = '';
  try { recaptchaToken = await getRecaptchaToken(action); } catch { return { success: false, message: 'Our spam check couldn’t load. Check your connection and try again.' }; }
  try {
    const res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, recaptchaToken }) });
    return (await res.json()) as { success: boolean; message?: string; emailSent?: boolean };
  } catch {
    return { success: false, message: 'Something went wrong. Please try again.' };
  }
}

function useCopy() {
  const [msg, setMsg] = useState('');
  return { msg, copy: async (t: string) => { try { await navigator.clipboard.writeText(t); setMsg('Copied'); } catch { setMsg('Select and copy: ' + t); } } };
}

/* ---------- The question engine ---------- */
function Quiz({ name, onDone }: { name?: string; onDone: (idx: number[]) => void }) {
  const order = useMemo(() => QUESTIONS.map((q) => {
    const o = q.o.map((_, k) => k);
    for (let j = o.length - 1; j > 0; j--) { const r = Math.floor(Math.random() * (j + 1)); [o[j], o[r]] = [o[r], o[j]]; }
    return o;
  }), []);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<(number | null)[]>(() => QUESTIONS.map(() => null));
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const box = useRef<HTMLDivElement>(null);
  const q = QUESTIONS[i];

  function pick(k: number) {
    if (i === 0 && ans[0] === null) track('quiz_start', { quiz_mode: name ? 'peer_rating' : 'self' });
    const next = [...ans]; next[i] = k; setAns(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => (i < QUESTIONS.length - 1 ? setI(i + 1) : onDone(next as number[])), 220);
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).matches('input,textarea,select') || !box.current?.offsetParent) return;
      const v = Number(e.key);
      if (v >= 1 && v <= order[i].length) pick(order[i][v - 1]);
      else if (e.key === 'ArrowLeft' && i > 0) setI(i - 1);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  return (
    <div ref={box}>
      <div className="pfq-prog"><span>{i + 1} of {QUESTIONS.length}</span><div className="pfq-bar"><i style={{ width: `${(i / QUESTIONS.length) * 100}%` }} /></div></div>
      <div className="pfq-card" aria-live="polite">
        <div className="pfq-part">{name ? q.p : q.p.replace('What they actually do', 'What you actually do')}</div>
        <h2 className="pfq-q">{name ? q.r.replaceAll('{n}', name) : q.s}</h2>
        <div className="pfq-opts" role="radiogroup" aria-label="Choose one">
          {order[i].map((k, n) => (
            <button key={k} type="button" role="radio" aria-checked={ans[i] === k} className={`pfq-opt${ans[i] === k ? ' on' : ''}`} onClick={() => pick(k)}>
              <b>{n + 1}</b>{q.o[k][1]}
            </button>
          ))}
        </div>
      </div>
      <div className="pfq-nav">
        <button type="button" className="btn btn--ghost" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        <span className="muted pfq-small">Tip: press 1–{order[i].length} to answer</span>
      </div>
    </div>
  );
}

/* ---------- Shared bits ---------- */
function Details({ title, lead, button, busy, onSubmit, err }: { title: string; lead: string; button: string; busy: boolean; err: string; onSubmit: (d: Record<string, unknown>) => void }) {
  return (
    <form className="pfq-card form" onFocus={() => loadRecaptcha().catch(() => {})} onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const d = Object.fromEntries(f.entries()) as Record<string, unknown>;
      d.consent = f.get('consent') === 'on';
      d.marketingOptIn = f.get('marketingOptIn') === 'on';
      onSubmit(d);
    }}>
      <div className="full"><h2 className="pfq-q">{title}</h2><p className="muted" style={{ marginTop: 8 }}>{lead}</p></div>
      <div className="hp" aria-hidden="true"><label htmlFor="pfq-website">Leave this empty</label><input id="pfq-website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <div className="field"><label htmlFor="pfq-name">Your name *</label><input id="pfq-name" name="name" required maxLength={60} autoComplete="name" defaultValue={store.get('pf-name')} /></div>
      <div className="field"><label htmlFor="pfq-email">Email *</label><input id="pfq-email" name="email" type="email" required autoComplete="email" defaultValue={store.get('pf-email')} /></div>
      <div className="field"><label htmlFor="pfq-org">Organisation</label><input id="pfq-org" name="organisation" autoComplete="organization" /></div>
      <div className="field"><label htmlFor="pfq-role">Your role</label><input id="pfq-role" name="role" placeholder="e.g. Operations manager" autoComplete="organization-title" /></div>
      <div className="field"><label htmlFor="pfq-sector">Sector</label><select id="pfq-sector" name="sector" defaultValue=""><option value="">Choose…</option>{SECTORS.map((s) => <option key={s}>{s}</option>)}</select></div>
      <div className="field"><label htmlFor="pfq-country">Country</label><input id="pfq-country" name="country" autoComplete="country-name" /></div>
      <div className="field full"><label htmlFor="pfq-phone">Phone / WhatsApp (optional)</label><input id="pfq-phone" name="phone" autoComplete="tel" /></div>
      <label className="pfq-check full"><input type="checkbox" name="consent" required /> <span>I agree to Shedfactory storing my answers and details and emailing me my result. *</span></label>
      <label className="pfq-check full"><input type="checkbox" name="marketingOptIn" /> <span>I’d like to hear about People Framework workshops for teams.</span></label>
      {err && <p className="form-note form-note--err">{err}</p>}
      <div className="full"><button className="btn btn--primary" disabled={busy}>{busy ? 'Sending…' : button}</button></div>
      <div className="full"><RecaptchaNotice /></div>
    </form>
  );
}

/* ---------- Self tab ---------- */
function SelfTab({ goPeer }: { goPeer: () => void }) {
  const [stage, setStage] = useState<'quiz' | 'details' | 'result'>('quiz');
  const [idx, setIdx] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [mailNote, setMailNote] = useState('');
  const [run, setRun] = useState(0);
  const { msg, copy } = useCopy();

  async function submit(d: Record<string, unknown>) {
    setBusy(true); setErr('');
    const r = await post({ ...d, kind: 'self', answers: idx });
    setBusy(false);
    if (!r.success) { setErr(r.message || 'Please check your details.'); return; }
    store.set('pf-name', String(d.name)); store.set('pf-email', String(d.email)); store.set('pf-self', encode(idx, false));
    track('quiz_complete', { quiz_mode: 'self', primary_type: rank(score(idx))[0], sector: String(d.sector || '') });
    track('generate_lead', { form: 'quiz', workshop_opt_in: d.marketingOptIn === true });
    setMailNote(r.emailSent ? `We’ve emailed your result to ${d.email}.` : 'Your result is saved. We couldn’t send the email just now, so keep a copy of your code below.');
    setStage('result'); toQuiz();
  }

  if (stage === 'quiz') return <Quiz key={run} onDone={(a) => { setIdx(a); setStage('details'); toQuiz(); }} />;
  if (stage === 'details') return <Details title="Where should we send your result?" lead="Your result appears on the next screen and we’ll email you a copy to keep." button="See my result" busy={busy} err={err} onSubmit={submit} />;

  const pc = score(idx), o = rank(pc), tp = TYPES[o[0]], ts = TYPES[o[1]], code = encode(idx, false);
  return (
    <QuizResultCard
      idx={idx}
      own
      note={mailNote && <p className="form-note form-note--ok" style={{ margin: 0 }}>{mailNote} Your result also lives at <a href={`/quiz/r/${code}`}>shedfactory.co/quiz/r/{code}</a>, so you can come back to it any time.</p>}
      actions={
        <div className="btn-row">
          <button className="btn btn--primary" onClick={goPeer}>Get peer feedback</button>
          <ShareResult code={code} typeOne={tp.one} />
          <button className="btn btn--ghost" onClick={() => copy(`My People Framework result: ${tp.n} (${tp.b}), with ${ts.n} (${ts.b}) as my secondary type. See it at https://shedfactory.co/quiz/r/${code}`)}>Copy my result</button>
          <button className="btn btn--ghost" onClick={() => { setRun(run + 1); setStage('quiz'); setMailNote(''); toQuiz(); }}>Take it again</button>
          <span className="muted pfq-small" role="status">{msg}</span>
        </div>
      }
    />
  );
}

/* ---------- Peer tab ---------- */
function PeerTab() {
  const [view, setView] = useState<'home' | 'rateStart' | 'rateQuiz' | 'rateDone' | 'compare' | 'compareResult'>('home');
  const [ratee, setRatee] = useState('');
  const [rater, setRater] = useState('');
  const [peerIdx, setPeerIdx] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [note, setNote] = useState('');
  const [selfCode, setSelfCode] = useState('');
  const [peerText, setPeerText] = useState('');
  const [cmp, setCmp] = useState<{ self: Scores; peers: Scores[]; skipped: string[] } | null>(null);
  const { msg, copy } = useCopy();
  const go = (v: typeof view) => { setErr(''); setNote(''); setView(v); toQuiz(); };

  useEffect(() => { if (view === 'compare' && !selfCode) setSelfCode(store.get('pf-self')); }, [view, selfCode]);

  if (view === 'home') return (
    <div className="pfq-stack">
      <div className="pfq-box"><h3>How it works</h3>
        <p>1. Take the <strong>Self quiz</strong> and copy your code from the result.</p>
        <p>2. Ask 2–4 people who work with you to open <strong>shedfactory.co/quiz</strong>, choose <strong>Peer view → Rate a colleague</strong>, and send you their code.</p>
        <p>3. Paste all the codes into <strong>Compare</strong> to see your view next to theirs. We’ll email you the comparison.</p>
      </div>
      <div className="btn-row"><button className="btn btn--primary" onClick={() => go('rateStart')}>Rate a colleague</button><button className="btn btn--ghost" onClick={() => go('compare')}>Compare results</button></div>
    </div>
  );

  if (view === 'rateStart') return (
    <form className="pfq-card form" onSubmit={(e) => { e.preventDefault(); if (ratee.trim()) go('rateQuiz'); }}>
      <div className="full"><h2 className="pfq-q">Who are you rating?</h2><p className="muted" style={{ marginTop: 8 }}>Answer for what this person actually does, not what they’d like to do.</p></div>
      <div className="field"><label htmlFor="pfq-ratee">Their first name *</label><input id="pfq-ratee" required maxLength={40} value={ratee} onChange={(e) => setRatee(e.target.value)} /></div>
      <div className="field"><label htmlFor="pfq-rater">Your name</label><input id="pfq-rater" maxLength={60} value={rater} onChange={(e) => setRater(e.target.value)} autoComplete="name" /></div>
      <div className="full btn-row"><button className="btn btn--primary">Start</button><button type="button" className="btn btn--ghost" onClick={() => go('home')}>Back</button></div>
    </form>
  );

  if (view === 'rateQuiz') return <Quiz name={ratee.trim()} onDone={(a) => { setPeerIdx(a); track('quiz_complete', { quiz_mode: 'peer_rating' }); go('rateDone'); }} />;

  if (view === 'rateDone') {
    const code = encode(peerIdx, true), n = ratee.trim();
    return (
      <div className="pfq-card pfq-stack">
        <h2 className="pfq-q">Thanks. Send this code to {n}</h2>
        <div className="pfq-code">{code}</div>
        <div className="btn-row"><button className="btn btn--ghost" onClick={() => copy(`Here’s my People Framework peer code for you: ${code}. Compare it at https://shedfactory.co/quiz`)}>Copy message</button><span className="muted pfq-small" role="status">{msg}</span></div>
        <form className="form" onFocus={() => loadRecaptcha().catch(() => {})} onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          setBusy(true); setErr(''); setNote('');
          const r = await post({ kind: 'peer', name: n, email: f.get('email'), raterName: rater, answers: peerIdx, website: f.get('website') });
          setBusy(false);
          if (!r.success) setErr(r.message || 'Please check the email address.');
          else setNote(r.emailSent ? `Sent. ${n} will get the code by email.` : 'Saved, but the email couldn’t be sent just now. Please copy the message instead.');
        }}>
          <div className="hp" aria-hidden="true"><label htmlFor="pfq-website2">Leave this empty</label><input id="pfq-website2" name="website" tabIndex={-1} autoComplete="off" /></div>
          <div className="field full"><label htmlFor="pfq-rateemail">Or email it to {n} (optional)</label><input id="pfq-rateemail" name="email" type="email" required placeholder={`${n.toLowerCase()}@example.com`} /></div>
          {err && <p className="form-note form-note--err">{err}</p>}
          {note && <p className="form-note form-note--ok">{note}</p>}
          <div className="full btn-row"><button className="btn btn--primary" disabled={busy}>{busy ? 'Sending…' : 'Email the code'}</button><button type="button" className="btn btn--ghost" onClick={() => { setRatee(''); go('home'); }}>Done</button></div>
          <div className="full"><RecaptchaNotice /></div>
        </form>
      </div>
    );
  }

  if (view === 'compare') return (
    <div className="pfq-stack">
      <div className="pfq-card form">
        <div className="full"><h2 className="pfq-q">Compare your view with theirs</h2></div>
        <div className="field full"><label htmlFor="pfq-selfcode">Your own code (from the Self quiz) *</label><input id="pfq-selfcode" value={selfCode} onChange={(e) => setSelfCode(e.target.value)} placeholder="PF-S-…" autoComplete="off" /></div>
        <div className="field full"><label htmlFor="pfq-peers">Your colleagues’ codes, one per line *</label><textarea id="pfq-peers" value={peerText} onChange={(e) => setPeerText(e.target.value)} placeholder={'PF-P-…\nPF-P-…'} /></div>
      </div>
      <Details title="Where should we send your comparison?" lead="You’ll see it on the next screen, and we’ll email you a copy." button="Compare" busy={busy} err={err} onSubmit={async (d) => {
        const me = decode(selfCode);
        const lines = peerText.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
        const good: number[][] = [], skipped: string[] = [];
        lines.forEach((l) => { const x = decode(l); if (x && x.peer) good.push(x.idx); else skipped.push(l); });
        if (!me || me.peer) { setErr('Your own code looks wrong. It starts PF-S and comes from the Self quiz.'); return; }
        if (!good.length) { setErr('Add at least one colleague code (they start PF-P).'); return; }
        setBusy(true); setErr('');
        const r = await post({ ...d, kind: 'compare', selfCode, peerCodes: lines });
        setBusy(false);
        if (!r.success) { setErr(r.message || 'Please check your details.'); return; }
        store.set('pf-name', String(d.name)); store.set('pf-email', String(d.email));
        setNote(r.emailSent ? `We’ve emailed the comparison to ${d.email}.` : 'We couldn’t send the email just now, but here’s your comparison.');
        setCmp({ self: score(me.idx), peers: good.map(score), skipped });
        track('quiz_compare', { peer_count: good.length });
        track('generate_lead', { form: 'quiz_compare', workshop_opt_in: d.marketingOptIn === true });
        setView('compareResult'); toQuiz();
      }} />
      <button className="btn btn--ghost" style={{ justifySelf: 'start' }} onClick={() => go('home')}>Back</button>
    </div>
  );

  // compareResult
  if (!cmp) return null;
  const r = compareViews(cmp.self, cmp.peers);
  const tp = TYPES[r.peerTop], ts = TYPES[r.peerSecond], mine = TYPES[r.selfTop];
  return (
    <div className="pfq-res">
      <div className="pfq-res-head">
        <small>How {cmp.peers.length > 1 ? `${cmp.peers.length} colleagues see` : '1 colleague sees'} you</small>
        <h2>{tp.n}</h2>
        <div className="pfq-br">({tp.b}), with {ts.n} ({ts.b}) second</div>
        <div>Family: <strong>{FAMILIES[tp.f].n}</strong> · Your own view: {mine.n}</div>
      </div>
      <div className="pfq-res-body">
        {note && <p className="form-note form-note--ok" style={{ margin: 0 }}>{note}</p>}
        {cmp.skipped.length > 0 && <p className="form-note form-note--err" style={{ margin: 0 }}>Skipped {cmp.skipped.length} code{cmp.skipped.length > 1 ? 's' : ''} that couldn’t be read: {cmp.skipped.join(', ')}</p>}
        <div className="pfq-box"><h3>Do you see yourself as others do?</h3><p>{r.agreement === 'strong' ? <><strong>Strong agreement.</strong> You and your colleagues both see you as {tp.one}.</> : r.agreement === 'partial' ? <><strong>Partial agreement.</strong> You see yourself as {mine.one}; others see you first as {tp.one}.</> : <><strong>Low agreement.</strong> You see yourself as {mine.one}, but others see {tp.one}. This gap is worth a conversation: ask a colleague for examples.</>}</p></div>
        <div className="pfq-box"><h3>Blind spots</h3>{r.gaps.length ? r.gaps.map((x) => <p key={x.k}>{x.d > 0 ? <>Others see more <strong>{TYPES[x.k].sh}</strong> in you than you do (+{x.d}).</> : <>You see more <strong>{TYPES[x.k].sh}</strong> in yourself than others do ({x.d}).</>}</p>) : <p>No big gaps: no type differs by 20 points or more.</p>}</div>
        <div><h3 className="pfq-h">You vs. your colleagues</h3><p className="muted pfq-small" style={{ margin: '0 0 10px' }}>First bar: you. White bar: your colleagues’ average.</p><Bars rows={rank(r.avg).map((k) => ({ k, vals: [cmp.self[k], r.avg[k]] }))} /></div>
        <div className="pfq-box"><h3>What others value in you</h3><p>{tp.g}</p><p className="muted pfq-small">Shadow to watch, as others may see it: {tp.s}</p></div>
        <button className="btn btn--ghost" style={{ justifySelf: 'start' }} onClick={() => go('home')}>Back to Peer view</button>
        <Cta />
      </div>
    </div>
  );
}

/* ---------- Find a past result ---------- */
function FindResult() {
  const [last, setLast] = useState('');
  const [code, setCode] = useState('');
  const [codeErr, setCodeErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => { const c = store.get('pf-self'); if (decode(c)?.peer === false) setLast(c); }, []);

  return (
    <div className="pfq-find">
      <h3>Taken the quiz before?</h3>
      {last && <p><a className="btn btn--ghost" href={`/quiz/r/${last}`}>Open your last result</a> <span className="muted pfq-small">Saved on this device.</span></p>}
      <form className="pfq-inline" onSubmit={(e) => {
        e.preventDefault();
        const d = decode(code);
        if (!d) { setCodeErr('That code doesn’t look right. It starts PF-S and is in your result email.'); return; }
        if (d.peer) { setCodeErr('That’s a peer code. Paste it into Peer view → Compare instead.'); return; }
        track('quiz_result_recover', { method: 'code' });
        location.href = `/quiz/r/${encode(d.idx, false)}`;
      }}>
        <label htmlFor="pfq-find-code">Have your result code?</label>
        <div><input id="pfq-find-code" value={code} onChange={(e) => { setCode(e.target.value); setCodeErr(''); }} placeholder="PF-S-…" autoComplete="off" /><button className="btn btn--ghost">Open</button></div>
        {codeErr && <p className="form-note form-note--err">{codeErr}</p>}
      </form>
      <form className="pfq-inline" onFocus={() => loadRecaptcha().catch(() => {})} onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setBusy(true); setNote(null);
        const r = await post({ email: f.get('email'), website: f.get('website') }, '/api/quiz/recover', 'quiz_recover');
        track('quiz_result_recover', { method: 'email' });
        setBusy(false);
        setNote({ ok: r.success, text: r.message || (r.success ? 'Sent.' : 'Something went wrong.') });
      }}>
        <div className="hp" aria-hidden="true"><label htmlFor="pfq-find-hp">Leave this empty</label><input id="pfq-find-hp" name="website" tabIndex={-1} autoComplete="off" /></div>
        <label htmlFor="pfq-find-email">Or get your past results by email</label>
        <div><input id="pfq-find-email" name="email" type="email" required placeholder="The email you used" autoComplete="email" defaultValue={store.get('pf-email')} /><button className="btn btn--ghost" disabled={busy}>{busy ? 'Sending…' : 'Email me'}</button></div>
        {note && <p className={`form-note ${note.ok ? 'form-note--ok' : 'form-note--err'}`}>{note.text}</p>}
      </form>
    </div>
  );
}

/* ---------- Tabs ---------- */
export default function PeopleQuiz() {
  const [tab, setTab] = useState<'self' | 'peer'>('self');
  const [ready, setReady] = useState(false); // answer order is shuffled in the browser, so render after mount
  useEffect(() => {
    setReady(true);
    const sync = () => setTab(location.hash === '#peer' ? 'peer' : 'self');
    sync(); addEventListener('hashchange', sync);
    return () => removeEventListener('hashchange', sync);
  }, []);
  const top = useRef<HTMLDivElement>(null);
  const choose = (t: 'self' | 'peer') => {
    setTab(t);
    history.replaceState(null, '', `#${t}`);
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  if (!ready) return <div className="pfq"><p className="muted">Loading the quiz…</p></div>;

  return (
    <div className="pfq" ref={top} style={{ scrollMarginTop: 90 }}>
      <div role="tabpanel" hidden={tab !== 'self'}><SelfTab goPeer={() => choose('peer')} /></div>
      <div role="tabpanel" hidden={tab !== 'peer'}><PeerTab /></div>
      {/* The switcher sits below the quiz, so it never interrupts the flow in progress */}
      <div className="pfq-switch">
        <h3>Two ways to use the quiz</h3>
        <div className="pfq-tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'self'} className="pfq-tab" onClick={() => choose('self')}>1 · Self quiz</button>
          <button role="tab" aria-selected={tab === 'peer'} className="pfq-tab" onClick={() => choose('peer')}>2 · Peer view (360)</button>
        </div>
        <div className="pfq-diff">
          <div className={tab === 'self' ? 'on' : ''}><b>Self quiz: how you see yourself</b>22 forced choices, about 5 minutes. Quick and private, but it can only reflect your own view of yourself.</div>
          <div className={tab === 'peer' ? 'on' : ''}><b>Peer view: how others see you</b>2–4 colleagues answer the same questions about you. You compare their view with yours. Harder to game, and it shows your blind spots.</div>
        </div>
        <FindResult />
      </div>
    </div>
  );
}
