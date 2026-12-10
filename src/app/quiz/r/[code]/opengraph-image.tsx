import { ImageResponse } from 'next/og';
import { decode, score, rank, TYPES, FAMILIES } from '@/lib/people-framework';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'People Framework result';

// The preview card WhatsApp, LinkedIn and X show when a result link is shared.
export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const d = decode(decodeURIComponent((await params).code));
  const pc = d && !d.peer ? score(d.idx) : null;
  const o = pc ? rank(pc) : null;
  const tp = o ? TYPES[o[0]] : null, ts = o ? TYPES[o[1]] : null;
  const fam = tp ? FAMILIES[tp.f] : null;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#1B2A41', color: '#F7F5F0', padding: '60px 72px', fontFamily: 'sans-serif' }}>
        <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: 3, color: '#D9C39A' }}>THE PEOPLE FRAMEWORK</div>
        {tp && fam && ts && o && pc ? (
          <div style={{ display: 'flex', flexDirection: 'column', marginTop: 28 }}>
            <div style={{ fontSize: 32, color: '#C9CED6' }}>My primary type</div>
            <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1.05, marginTop: 6 }}>{tp.n}</div>
            <div style={{ fontSize: 36, color: '#D9C39A', marginTop: 8 }}>{`(${tp.b}) · ${fam.n}`}</div>
            <div style={{ display: 'flex', gap: 12, marginTop: 36 }}>
              {o.slice(0, 4).map((k) => (
                <div key={k} style={{ display: 'flex', flexDirection: 'column', width: 250, padding: '14px 18px', borderRadius: 14, background: '#24365A' }}>
                  <div style={{ fontSize: 22, color: '#C9CED6' }}>{TYPES[k].sh}</div>
                  <div style={{ fontSize: 34, fontWeight: 700, color: FAMILIES[TYPES[k].f].c }}>{`${pc[k]}%`}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ fontSize: 80, fontWeight: 700, marginTop: 40 }}>Where do you fit?</div>
        )}
        <div style={{ display: 'flex', marginTop: 'auto', justifyContent: 'space-between', fontSize: 26, color: '#C9CED6' }}>
          <div>Find yours at shedfactory.co/quiz</div>
          <div>Designed by Stanley Ebosie (Hugo)</div>
        </div>
      </div>
    ),
    size,
  );
}
