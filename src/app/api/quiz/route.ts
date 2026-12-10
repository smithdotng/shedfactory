import { NextResponse } from 'next/server';
import { connectDB, QuizResult, isEmail, clean } from '@/lib/db';
import { verifyRecaptcha, clientIp, RECAPTCHA_FAIL_MESSAGE } from '@/lib/recaptcha-server';
import { validAnswers, score, rank, encode, decode, consistent } from '@/lib/people-framework';
import { sendMail } from '@/lib/mailer';
import { selfResultEmail, compareEmail, peerCodeEmail } from '@/lib/quiz-emails';

export const runtime = 'nodejs';

const fail = (message: string, status = 400) => NextResponse.json({ success: false, message }, { status });
// Names go into email subjects and bodies: keep them short and free of links.
const safeName = (v: unknown) => clean(v, 60).replace(/https?:\/\/\S+|www\.\S+/gi, '').replace(/[<>]/g, '').trim();

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail('Invalid request');
  }
  if (clean(body.website, 200)) return NextResponse.json({ success: true, emailSent: false });

  const ip = clientIp(req);
  const captcha = await verifyRecaptcha(body.recaptchaToken, 'quiz', ip);
  if (!captcha.ok) {
    console.warn('Quiz blocked by reCAPTCHA:', captcha.reason);
    return fail(RECAPTCHA_FAIL_MESSAGE);
  }

  const kind = body.kind === 'compare' || body.kind === 'peer' ? body.kind : 'self';
  const email = clean(body.email, 254).toLowerCase();
  const name = safeName(body.name);
  if (!name || !isEmail(email)) return fail(kind === 'peer' ? 'Please give their first name and a valid email.' : 'Please give your name and a valid email.');
  if (kind !== 'peer' && body.consent !== true) return fail('Please tick the box to agree to us storing your result and emailing it to you.');

  // Check the answers or codes before touching the database.
  if (kind !== 'compare' && !validAnswers(body.answers)) return fail('Your answers could not be read. Please take the quiz again.');
  if (kind === 'compare') {
    const me = decode(body.selfCode);
    if (!me || me.peer) return fail('Your own code looks wrong. It starts PF-S and comes from the Self quiz.');
    const list = Array.isArray(body.peerCodes) ? body.peerCodes : [];
    if (!list.some((c) => decode(c)?.peer)) return fail('Add at least one valid colleague code (they start PF-P).');
  }

  try {
    await connectDB();
    // Basic abuse guard: at most 30 submissions an hour from one address.
    if (ip && (await QuizResult.countDocuments({ ip, submittedAt: { $gt: new Date(Date.now() - 3600_000) } })) >= 30) {
      return fail('Too many submissions from your network. Please try again later.', 429);
    }

    const details = {
      name,
      email,
      phone: clean(body.phone, 60),
      organisation: clean(body.organisation, 200),
      role: clean(body.role, 120),
      sector: clean(body.sector, 120),
      country: clean(body.country, 80),
      marketingOptIn: body.marketingOptIn === true,
      ip,
    };

    if (kind === 'self') {
      if (!validAnswers(body.answers)) return fail('Your answers could not be read. Please take the quiz again.');
      const idx = body.answers;
      const pc = score(idx), o = rank(pc), code = encode(idx, false);
      const doc = await QuizResult.create({ kind, ...details, code, answers: idx, scores: pc, primary: o[0], secondary: o[1] });
      const mail = await sendMail({ to: email, ...selfResultEmail(name, pc, code, consistent(idx, o[0])) });
      if (mail.sent) await QuizResult.updateOne({ _id: doc._id }, { emailSent: true });
      return NextResponse.json({ success: true, emailSent: mail.sent, code });
    }

    if (kind === 'compare') {
      const me = decode(body.selfCode);
      if (!me || me.peer) return fail('Your own code looks wrong. It starts PF-S and comes from the Self quiz.');
      const codes = (Array.isArray(body.peerCodes) ? body.peerCodes : []).slice(0, 20).map((c) => clean(c, 40));
      const peers = codes.map(decode).filter((d): d is { peer: boolean; idx: number[] } => !!d && d.peer);
      if (!peers.length) return fail('Add at least one valid colleague code (they start PF-P).');
      const self = score(me.idx), ps = peers.map((p) => score(p.idx));
      const mailContent = compareEmail(name, self, ps);
      const doc = await QuizResult.create({ kind, ...details, code: encode(me.idx, false), answers: me.idx, scores: self, primary: rank(self)[0], peerCount: peers.length, peerCodes: codes });
      const mail = await sendMail({ to: email, ...mailContent });
      if (mail.sent) await QuizResult.updateOne({ _id: doc._id }, { emailSent: true });
      return NextResponse.json({ success: true, emailSent: mail.sent });
    }

    // kind === 'peer': a colleague emails their peer code to the person they rated.
    if (!validAnswers(body.answers)) return fail('Your answers could not be read. Please rate them again.');
    const raterName = safeName(body.raterName) || 'A colleague';
    const idx = body.answers, code = encode(idx, true), pc = score(idx), o = rank(pc);
    const doc = await QuizResult.create({ kind, name: raterName, email, rateeName: name, code, answers: idx, scores: pc, primary: o[0], secondary: o[1], ip });
    const mail = await sendMail({ to: email, ...peerCodeEmail(raterName, name, code) });
    if (mail.sent) await QuizResult.updateOne({ _id: doc._id }, { emailSent: true });
    return NextResponse.json({ success: true, emailSent: mail.sent, code });
  } catch (err) {
    console.error('Quiz submission error:', err);
    return fail('Something went wrong saving your result. Please try again later.', 500);
  }
}
