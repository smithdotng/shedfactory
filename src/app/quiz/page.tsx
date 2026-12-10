import { pageMeta } from '@/lib/seo';
import PageHero from '@/components/PageHero';
import PeopleQuiz from '@/components/PeopleQuiz';

export const metadata = pageMeta({
  title: 'People Framework Quiz: Where Do You Fit?',
  description:
    'Take the free People Framework quiz by Stanley Ebosie (Hugo): 22 forced choices that show your type among four families and eight types, plus a 360 peer view that compares how you see yourself with how colleagues see you.',
  path: '/quiz',
  image: '/og/quiz.jpg',
});

export default function QuizPage() {
  return (
    <>
      <PageHero
        crumbs={[{ href: '/blog/the-people-framework', label: 'The People Framework' }, { label: 'Quiz' }]}
        eyebrow="The People Framework · designed by Stanley Ebosie (Hugo)"
        title={<>Where do <span className="grad-text">you fit?</span></>}
        lead="Every option is a strength, so there’s no right answer. Pick what you really do, not what sounds best, and we’ll email you your result."
        bg="/assets/images/backgrounds/page-header-bg-service.jpg"
      />
      <section className="section">
        <div className="wrap pfq-wrap">
          <PeopleQuiz />
          <p className="muted pfq-small" style={{ textAlign: 'center', marginTop: 36 }}>
            The People Framework, designed by Stanley Ebosie (Hugo) · Shedfactory. A reflection tool, not a clinical or psychometric assessment.
          </p>
        </div>
      </section>
    </>
  );
}
