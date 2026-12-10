import { TYPES, FAMILIES, OPP_TENSION, rank, clarity, type Scores, type TypeKey, compareViews } from './people-framework';
import { escapeHtml as e } from './mailer';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://shedfactory.co';
const NAVY = '#1B2A41';
const CHAMP = '#D9C39A';

// Table-based layout and inline styles, so it renders in Gmail, Outlook and phone mail apps.
function shell(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#F7F5F0;font-family:Arial,Helvetica,sans-serif;color:${NAVY}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F5F0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="background:${NAVY};padding:28px 28px 24px;color:#F7F5F0">
<div style="font-size:13px;font-weight:bold;letter-spacing:1px;color:${CHAMP}">THE PEOPLE FRAMEWORK</div>
<div style="font-family:Georgia,serif;font-size:30px;line-height:1.15;margin-top:8px">${title}</div></td></tr>
<tr><td style="padding:26px 28px;font-size:16px;line-height:1.55">${body}</td></tr>
<tr><td style="background:${CHAMP};padding:22px 28px;color:${NAVY};font-size:15px;line-height:1.5">
<strong style="font-size:17px">Want this for your whole team?</strong><br>Shedfactory can map your team, run a workshop and show you where your people are strongest and where you’re exposed.<br>
Email <a href="mailto:stanley@shedfactory.co" style="color:${NAVY};font-weight:bold">stanley@shedfactory.co</a> or just reply to this email.</td></tr>
<tr><td style="padding:16px 28px;font-size:12px;color:#5C6B7F">The People Framework, designed by Stanley Ebosie (Hugo) · Shedfactory · <a href="${SITE}/blog/the-people-framework" style="color:#5C6B7F">About the framework</a><br>A reflection tool, not a clinical or psychometric assessment.</td></tr>
</table></td></tr></table></body></html>`;
}

function barsHtml(rows: { label: string; color: string; vals: number[] }[]) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">${rows
    .map(
      (r) => `<tr><td style="padding:5px 10px 5px 0;width:38%;vertical-align:middle">${r.label}</td><td style="padding:5px 0;vertical-align:middle">${r.vals
        .map(
          (v, j) => {
            const c = j ? '#1B2A41' : r.color, cell = 'font-size:1px;line-height:1px;height:10px';
            const fill = v > 0 ? `<td width="${v}%" height="10" bgcolor="${c}" style="background:${c};${cell}">&nbsp;</td>` : '';
            const rest = v < 100 ? `<td height="10" bgcolor="#ECE8E0" style="background:#ECE8E0;${cell}">&nbsp;</td>` : '';
            return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;border-collapse:collapse;margin:3px 0"><tr>${fill}${rest}</tr></table>`;
          },
        )
        .join('')}</td><td style="padding:5px 0 5px 10px;text-align:right;white-space:nowrap;font-weight:bold;vertical-align:middle">${r.vals.map((v) => v + '%').join(' / ')}</td></tr>`,
    )
    .join('')}</table>`;
}

const box = (h: string, p: string) =>
  `<div style="border:1px solid #E2DDD3;border-radius:10px;padding:14px 16px;margin:16px 0"><div style="font-size:13px;font-weight:bold;color:#8A6F3E;margin-bottom:4px">${h}</div>${p}</div>`;

export function selfResultEmail(name: string, pc: Scores, code: string, isConsistent: boolean) {
  const o = rank(pc);
  const tp = TYPES[o[0]], ts = TYPES[o[1]], fam = FAMILIES[tp.f], of = FAMILIES[fam.opp];
  const c = clarity(pc);
  const clar = c.level === 'clear' ? `Clear. ${tp.n} leads your next type by ${c.gap} points.` : c.level === 'fairly clear' ? `Fairly clear. ${tp.n} and ${ts.n} are close, so read both: you may lean on each in different settings.` : `A genuine blend. Your top two are almost level; think of yourself as a ${tp.sh}–${ts.sh} blend.`;
  const first = e(name.split(' ')[0] || name);
  const html = shell(
    `${first}, you’re ${tp.one}`,
    `<p style="margin:0 0 6px">Your primary type is <strong>${tp.n} (${tp.b})</strong>, in the family <strong>${fam.n}</strong> (${fam.b}). You work ${tp.d}, and you add the most value at the <strong>${fam.st}</strong> stage.</p>
<p style="font-family:Georgia,serif;font-size:21px;margin:18px 0">“${tp.q}”</p>
${box('Your gift', tp.g)}${box('Your shadow', tp.s)}
<p>Your secondary type is <strong>${ts.n} (${ts.b})</strong>, so your profile is <strong>${tp.sh}–${ts.sh}</strong>.</p>
${box('How clear is your result?', `${clar}<br><span style="color:#5C6B7F;font-size:14px">${isConsistent ? 'The criticism you said you hear matches your family, which usually means your answers reflect what you really do.' : 'The criticism you said you hear belongs to a different family. Try the Peer view to see how others see you.'}</span>`)}
<div style="font-size:15px;font-weight:bold;margin:20px 0 8px">Your full profile</div>
${barsHtml(o.map((k) => ({ label: TYPES[k].n, color: FAMILIES[TYPES[k].f].c, vals: [pc[k]] })))}
${box('Who you need most', `Your opposite family is <strong>${of.n}</strong> (${of.b}). Expect some friction, ${OPP_TENSION[tp.f % 2]}, but teams work best when both are in the room.`)}
<p style="text-align:center;margin:22px 0"><a href="${SITE}/quiz/r/${code}" style="display:inline-block;background:${NAVY};color:#F7F5F0;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:999px">View or share your result online</a></p>
${box('Your code, for the Peer view', `<div style="font-family:Courier New,monospace;font-size:22px;font-weight:bold;letter-spacing:1px">${code}</div><span style="color:#5C6B7F;font-size:14px">Ask 2–4 colleagues to rate you at <a href="${SITE}/quiz#peer" style="color:#5C6B7F">${SITE.replace('https://', '')}/quiz</a>, then compare their codes with this one.</span>`)}`,
  );
  const text = `${name}, your People Framework result

Primary type: ${tp.n} (${tp.b}), family ${fam.n} (${fam.b}), stage ${fam.st}.
Core question: "${tp.q}"
Gift: ${tp.g}
Shadow: ${tp.s}
Secondary type: ${ts.n} (${ts.b}). Profile: ${tp.sh}–${ts.sh}.
How clear: ${clar}

Full profile:
${o.map((k) => `- ${TYPES[k].n}: ${pc[k]}%`).join('\n')}

View or share your result online: ${SITE}/quiz/r/${code}
Your code for the Peer view: ${code}
Get peer feedback: ${SITE}/quiz#peer

Want this for your whole team? Email stanley@shedfactory.co.
The People Framework, designed by Stanley Ebosie (Hugo) · Shedfactory`;
  return { subject: `Your People Framework result: ${tp.n} (${tp.b})`, html, text };
}

export function compareEmail(name: string, self: Scores, peers: Scores[]) {
  const r = compareViews(self, peers);
  const tp = TYPES[r.peerTop], ts = TYPES[r.peerSecond], mine = TYPES[r.selfTop];
  const verdict = { strong: `Strong agreement. You and your colleagues both see you as ${tp.one}.`, partial: `Partial agreement. You see yourself as ${mine.one}; others see you first as ${tp.one}.`, low: `Low agreement. You see yourself as ${mine.one}, but others see ${tp.one}. This gap is worth a conversation.` }[r.agreement];
  const gap = (x: { k: TypeKey; d: number }) => (x.d > 0 ? `Others see more ${TYPES[x.k].sh} in you than you do (+${x.d}).` : `You see more ${TYPES[x.k].sh} in yourself than others do (${x.d}).`);
  const order = rank(r.avg);
  const first = e(name.split(' ')[0] || name);
  const html = shell(
    `${first}, here’s how others see you`,
    `<p style="margin:0">${peers.length > 1 ? `${peers.length} colleagues see` : 'One colleague sees'} you as <strong>${tp.n} (${tp.b})</strong>, with ${ts.n} (${ts.b}) second. Your own view: ${mine.n}.</p>
${box('Do you see yourself as others do?', verdict)}
${box('Blind spots', r.gaps.length ? r.gaps.map(gap).join('<br>') : 'No big gaps: no type differs by 20 points or more.')}
<div style="font-size:15px;font-weight:bold;margin:20px 0 4px">You vs. your colleagues</div><div style="font-size:13px;color:#5C6B7F;margin-bottom:8px">First bar: you. Navy bar: your colleagues’ average.</div>
${barsHtml(order.map((k) => ({ label: TYPES[k].n, color: FAMILIES[TYPES[k].f].c, vals: [self[k], r.avg[k]] })))}
${box('What others value in you', `${tp.g}<br><span style="color:#5C6B7F;font-size:14px">Shadow to watch, as others may see it: ${tp.s}</span>`)}`,
  );
  const text = `${name}, how ${peers.length > 1 ? `${peers.length} colleagues see` : '1 colleague sees'} you

Others see you as: ${tp.n} (${tp.b}), then ${ts.n} (${ts.b}). Your own view: ${mine.n}.
${verdict}
Blind spots:
${r.gaps.length ? r.gaps.map((x) => '- ' + gap(x)).join('\n') : '- None of 20 points or more.'}

You / colleagues:
${order.map((k) => `- ${TYPES[k].n}: ${self[k]}% / ${r.avg[k]}%`).join('\n')}

Want this for your whole team? Email stanley@shedfactory.co.
The People Framework, designed by Stanley Ebosie (Hugo) · Shedfactory`;
  return { subject: `Your People Framework 360: others see you as ${tp.n}`, html, text };
}

export function peerCodeEmail(raterName: string, rateeName: string, code: string) {
  const r = e(raterName), n = e(rateeName.split(' ')[0] || rateeName);
  const html = shell(
    `${r} has rated you`,
    `<p style="margin:0">Hi ${n}, ${r} answered the People Framework questions about how you work. Here’s their peer code:</p>
<div style="font-family:Courier New,monospace;font-size:24px;font-weight:bold;letter-spacing:1px;text-align:center;border:2px dashed ${CHAMP};border-radius:10px;padding:14px;margin:18px 0">${code}</div>
<p>To see how others see you, open <a href="${SITE}/quiz#peer" style="color:${NAVY};font-weight:bold">${SITE.replace('https://', '')}/quiz</a>, take the Self quiz if you haven’t, then choose <strong>Peer view → Compare results</strong> and paste this code with any others you receive.</p>`,
  );
  const text = `Hi ${rateeName}, ${raterName} rated you in the People Framework.\n\nTheir peer code: ${code}\n\nCompare it at ${SITE}/quiz#peer (Peer view → Compare results).\n\nThe People Framework, designed by Stanley Ebosie (Hugo) · Shedfactory`;
  return { subject: `${raterName} sent you a People Framework peer code`, html, text };
}

export function recoverEmail(results: { code: string; primary?: string; submittedAt: Date }[]) {
  const fmt = (d: Date) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const name = (k?: string) => (k && k in TYPES ? `${TYPES[k as TypeKey].n} (${TYPES[k as TypeKey].b})` : 'Your result');
  const rows = results
    .map((r) => `<tr><td style="padding:12px 0;border-bottom:1px solid #E2DDD3"><a href="${SITE}/quiz/r/${r.code}" style="color:${NAVY};font-weight:bold;font-size:17px">${name(r.primary)}</a><br><span style="color:#5C6B7F;font-size:14px">Taken ${fmt(r.submittedAt)} · code ${r.code}</span></td></tr>`)
    .join('');
  const html = shell(
    'Your People Framework results',
    `<p style="margin:0 0 8px">Here ${results.length > 1 ? `are the ${results.length} results` : 'is the result'} saved for this email address. Tap one to open it.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
<p style="color:#5C6B7F;font-size:14px;margin-top:16px">Didn’t ask for this? You can ignore this email; nothing has changed.</p>`,
  );
  const text = `Your People Framework results\n\n${results.map((r) => `- ${name(r.primary)}, taken ${fmt(r.submittedAt)}: ${SITE}/quiz/r/${r.code}`).join('\n')}\n\nDidn't ask for this? You can ignore this email.\n\nThe People Framework, designed by Stanley Ebosie (Hugo) · Shedfactory`;
  return { subject: 'Your People Framework results', html, text };
}
