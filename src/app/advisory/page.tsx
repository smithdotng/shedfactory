import { Check } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { advisory } from '@/lib/content';
import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';
import AdvisoryIcon from '@/components/AdvisoryIcon';

export const metadata = pageMeta({
  title: 'Advisory: IT Consulting',
  description:
    'Shedfactory Advisory is the IT consulting arm of Shedfactory: information systems strategy, social media strategy, IT procurement, digital transformation, cloud, cybersecurity and fractional CTO support.',
  path: '/advisory',
  image: '/og/advisory.jpg',
});

export default function Advisory() {
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Advisory' }]}
        eyebrow="Shedfactory Advisory · IT consulting"
        title={<>Technology decisions, <span className="grad-text">made with confidence.</span></>}
        lead={advisory.intro}
        bg="/assets/images/backgrounds/page-header-bg-service.jpg"
      />

      <section className="section">
        <div className="wrap split split--top">
          <div>
            <span className="eyebrow">Why Advisory</span>
            <h2 className="h-section">Independent advice, from people who build.</h2>
            <ul className="check-list">
              {advisory.why.map((w) => (
                <li key={w}><Check size={18} /> <span>{w}</span></li>
              ))}
            </ul>
            <a href="#consult" className="btn btn--primary">Book a free consultation</a>
          </div>
          <div className="studio-panel">
            <h3 style={{ fontSize: 22 }}>Who we advise</h3>
            <div className="chips">
              {advisory.sectors.map((s) => (
                <span key={s} className="chip">{s}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">What we do</span>
            <h2 className="h-section">Everything under IT consulting</h2>
            <p className="lead">From the first strategy session to the last supplier invoice, we help you get technology right.</p>
          </div>
          <div className="advisory-grid">
            {advisory.offerings.map((o) => (
              <article className="advisory-card" key={o.title}>
                <span className="advisory-card__icon"><AdvisoryIcon name={o.icon} /></span>
                <h3>{o.title}</h3>
                <p>{o.text}</p>
                <ul>
                  {o.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">How we work</span>
            <h2 className="h-section">Assess. Advise. Act. Review.</h2>
          </div>
          <div className="steps">
            {advisory.steps.map((s, i) => (
              <div className="step" key={s.title}>
                <span className="step__num">0{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">Ways to engage</span>
            <h2 className="h-section">Start small, or bring us in for the long run</h2>
          </div>
          <div className="models">
            {advisory.engagements.map((m) => (
              <div className="model" key={m.title}>
                <h3>{m.title}</h3>
                <p>{m.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--raised" id="consult">
        <div className="wrap split split--top">
          <div>
            <span className="eyebrow">Talk to an advisor</span>
            <h2 className="h-section">Book a free consultation</h2>
            <p className="lead">Tell us what you’re working on. We’ll reply within 24 hours to arrange a call, then propose a scope and fee before any work begins.</p>
            <div className="faq" style={{ marginTop: 40 }}>
              {advisory.faqs.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <div className="studio-panel" style={{ background: 'var(--ink)' }}>
            <ContactForm variant="advisory" />
          </div>
        </div>
      </section>
    </>
  );
}
