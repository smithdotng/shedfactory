import type { Metadata } from 'next';
import { revalidatePath } from 'next/cache';
import { connectDB, Contact, Subscriber, QuizResult } from '@/lib/db';
import { TYPES, type TypeKey } from '@/lib/people-framework';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

type ContactDoc = {
  _id: { toString(): string };
  name: string; email: string; phone?: string; subject?: string; message: string;
  type?: string; stage?: string; submittedAt: Date;
};
type QuizDoc = {
  _id: { toString(): string };
  kind: string; name?: string; email?: string; phone?: string; organisation?: string; role?: string; sector?: string; country?: string;
  primary?: string; secondary?: string; peerCount?: number; rateeName?: string; marketingOptIn?: boolean; emailSent?: boolean; code?: string; submittedAt: Date;
};
type SubDoc = { _id: { toString(): string }; email: string; subscribedAt: Date };

async function deleteContact(formData: FormData) {
  'use server';
  await connectDB();
  await Contact.findByIdAndDelete(String(formData.get('id')));
  revalidatePath('/admin');
}

async function deleteQuiz(formData: FormData) {
  'use server';
  await connectDB();
  await QuizResult.findByIdAndDelete(String(formData.get('id')));
  revalidatePath('/admin');
}

const typeName = (k?: string) => (k && k in TYPES ? TYPES[k as TypeKey].n : '—');

async function deleteSubscriber(formData: FormData) {
  'use server';
  await connectDB();
  await Subscriber.findByIdAndDelete(String(formData.get('id')));
  revalidatePath('/admin');
}

const fmt = (d: Date) => new Date(d).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

export default async function Admin() {
  let contacts: ContactDoc[] = [];
  let subscribers: SubDoc[] = [];
  let quiz: QuizDoc[] = [];
  let error = '';
  try {
    await connectDB();
    contacts = (await Contact.find().sort({ submittedAt: -1 }).lean()) as unknown as ContactDoc[];
    subscribers = (await Subscriber.find().sort({ subscribedAt: -1 }).lean()) as unknown as SubDoc[];
    quiz = (await QuizResult.find().sort({ submittedAt: -1 }).limit(500).lean()) as unknown as QuizDoc[];
  } catch (e) {
    error = e instanceof Error ? e.message : 'Database error';
  }

  return (
    <section className="section">
      <div className="wrap">
        <h1 className="h-section">Admin dashboard</h1>
        {error && <p className="form-note form-note--err">{error}</p>}

        <h2 style={{ fontSize: 24, marginTop: 40 }}>Messages ({contacts.length})</h2>
        <div className="admin-scroll">
          <table className="admin-table">
            <thead>
              <tr><th>Date</th><th>Type</th><th>From</th><th>Subject / stage</th><th>Message</th><th /></tr>
            </thead>
            <tbody>
              {contacts.map((c) => (
                <tr key={c._id.toString()}>
                  <td style={{ whiteSpace: 'nowrap' }}>{fmt(c.submittedAt)}</td>
                  <td>{c.type === 'startup' ? 'Startup' : c.type === 'advisory' ? 'Advisory' : 'General'}</td>
                  <td>{c.name}<br /><a href={`mailto:${c.email}`} className="muted">{c.email}</a>{c.phone && <><br /><span className="muted">{c.phone}</span></>}</td>
                  <td>{c.subject}{c.stage && <><br /><span className="muted">{c.stage}</span></>}</td>
                  <td style={{ maxWidth: 420, whiteSpace: 'pre-wrap' }}>{c.message}</td>
                  <td>
                    <form action={deleteContact}><input type="hidden" name="id" value={c._id.toString()} /><button className="link-btn">Delete</button></form>
                  </td>
                </tr>
              ))}
              {!contacts.length && <tr><td colSpan={6} className="muted">No messages yet.</td></tr>}
            </tbody>
          </table>
        </div>

        <h2 style={{ fontSize: 24, marginTop: 50 }}>People Framework quiz ({quiz.length})</h2>
        <p className="muted" style={{ marginTop: 6 }}>Self results, 360 comparisons and peer codes emailed to someone. ★ = ticked “I’d like to hear about workshops for teams”. Use “View full result” to see everything for an entry.</p>
        <div className="admin-scroll">
          <table className="admin-table">
            <thead><tr><th>Date</th><th>Kind</th><th>Person</th><th>Organisation / role</th><th>Result</th><th>Email sent</th><th /></tr></thead>
            <tbody>
              {quiz.map((q) => (
                <tr key={q._id.toString()}>
                  <td style={{ whiteSpace: 'nowrap' }}>{fmt(q.submittedAt)}</td>
                  <td>{q.kind === 'self' ? 'Self' : q.kind === 'compare' ? `360 (${q.peerCount ?? 0} peers)` : 'Peer code'}</td>
                  <td>
                    {q.kind === 'peer' ? <>{q.name} rated {q.rateeName}<br /><span className="muted">sent to {q.email}</span></> : <>{q.marketingOptIn ? '★ ' : ''}{q.name}<br /><a href={`mailto:${q.email}`} className="muted">{q.email}</a>{q.phone && <><br /><span className="muted">{q.phone}</span></>}</>}
                  </td>
                  <td>{q.organisation}{q.role && <><br /><span className="muted">{q.role}</span></>}{(q.sector || q.country) && <><br /><span className="muted">{[q.sector, q.country].filter(Boolean).join(' · ')}</span></>}</td>
                  <td>
                    {typeName(q.primary)}{q.secondary && <><br /><span className="muted">then {typeName(q.secondary)}</span></>}
                    <br /><a href={`/admin/quiz/${q._id.toString()}`}>View full result →</a>
                  </td>
                  <td>{q.emailSent ? 'Yes' : 'No'}</td>
                  <td><form action={deleteQuiz}><input type="hidden" name="id" value={q._id.toString()} /><button className="link-btn">Delete</button></form></td>
                </tr>
              ))}
              {!quiz.length && <tr><td colSpan={7} className="muted">No quiz results yet.</td></tr>}
            </tbody>
          </table>
        </div>

        <h2 style={{ fontSize: 24, marginTop: 50 }}>Newsletter subscribers ({subscribers.length})</h2>
        <div className="admin-scroll">
          <table className="admin-table">
            <thead><tr><th>Email</th><th>Subscribed</th><th /></tr></thead>
            <tbody>
              {subscribers.map((s) => (
                <tr key={s._id.toString()}>
                  <td>{s.email}</td>
                  <td>{fmt(s.subscribedAt)}</td>
                  <td><form action={deleteSubscriber}><input type="hidden" name="id" value={s._id.toString()} /><button className="link-btn">Delete</button></form></td>
                </tr>
              ))}
              {!subscribers.length && <tr><td colSpan={3} className="muted">No subscribers yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
