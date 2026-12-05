import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { advisory } from '@/lib/content';
import AdvisoryIcon from './AdvisoryIcon';

export default function AdvisoryBand() {
  const featured = advisory.offerings.slice(0, 6);
  return (
    <div className="advisory-band">
      <div>
        <span className="eyebrow">Shedfactory Advisory</span>
        <h2 className="h-section">IT consulting for organisations that want to get technology right.</h2>
        <p className="lead">
          Our consulting arm helps you plan, buy and run technology — from an information systems strategy and social media strategy to IT procurement and security.
        </p>
        <Link href="/advisory" className="btn btn--primary" style={{ marginTop: 8 }}>
          Explore Advisory <ArrowRight size={18} />
        </Link>
      </div>
      <div className="advisory-band__list">
        {featured.map((o) => (
          <Link href="/advisory" key={o.title} className="advisory-band__item">
            <AdvisoryIcon name={o.icon} size={20} /> {o.title}
          </Link>
        ))}
      </div>
    </div>
  );
}
