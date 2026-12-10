import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { pageMeta } from '@/lib/seo';
import PageHero from '@/components/PageHero';
import QuizResultCard from '@/components/QuizResultCard';
import ShareResult from '@/components/ShareResult';
import { decode, encode, score, rank, TYPES } from '@/lib/people-framework';

type Props = { params: Promise<{ code: string }> };

// A self-quiz result, opened from a shared link, the result email, or "Find my result".
// The code holds only the answers (no name or email), so the page is safe to share.
function load(raw: string) {
  const d = decode(decodeURIComponent(raw));
  if (!d || d.peer) return null;
  const top = TYPES[rank(score(d.idx))[0]];
  return { idx: d.idx, code: encode(d.idx, false), top };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = load((await params).code);
  if (!r) return { title: 'Result not found', robots: { index: false } };
  return {
    ...pageMeta({
      title: `${r.top.n} (${r.top.b}): a People Framework result`,
      description: `${r.top.g} See the full profile, then take the free People Framework quiz by Stanley Ebosie (Hugo) to find where you fit.`,
      path: `/quiz/r/${r.code}`,
      image: `/quiz/r/${r.code}/opengraph-image`,
    }),
    robots: { index: false, follow: true },
  };
}

export default async function SharedResultPage({ params }: Props) {
  const r = load((await params).code);
  if (!r) notFound();
  return (
    <>
      <PageHero
        crumbs={[{ href: '/quiz', label: 'People Framework quiz' }, { label: 'Result' }]}
        eyebrow="The People Framework · designed by Stanley Ebosie (Hugo)"
        title={<>{r.top.n} <span className="grad-text">({r.top.b})</span></>}
        lead="A People Framework result. Bookmark this page to come back to it any time."
        bg="/assets/images/backgrounds/page-header-bg-service.jpg"
      />
      <section className="section">
        <div className="wrap pfq-wrap">
          <QuizResultCard
            idx={r.idx}
            own={false}
            actions={
              <div className="btn-row">
                <Link href="/quiz" className="btn btn--primary">Find where you fit</Link>
                <ShareResult code={r.code} typeOne={r.top.one} label="Share this result" />
                <Link href="/quiz#peer" className="btn btn--ghost">Get peer feedback</Link>
              </div>
            }
          />
          <p className="muted pfq-small" style={{ textAlign: 'center', marginTop: 24 }}>
            Result code <strong>{r.code}</strong> · The People Framework, designed by Stanley Ebosie (Hugo) · Shedfactory. A reflection tool, not a clinical or psychometric assessment.
          </p>
        </div>
      </section>
    </>
  );
}
