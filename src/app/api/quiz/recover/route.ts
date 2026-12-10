import { NextResponse } from 'next/server';
import { connectDB, QuizResult, isEmail, clean } from '@/lib/db';
import { verifyRecaptcha, clientIp, RECAPTCHA_FAIL_MESSAGE } from '@/lib/recaptcha-server';
import { sendMail } from '@/lib/mailer';
import { recoverEmail } from '@/lib/quiz-emails';

export const runtime = 'nodejs';

// "Find my result": emails links to the past self-quiz results saved for an address.
// The reply is the same whether or not anything was found, so it can't be used to check who took the quiz.
const DONE = 'If we have results for that email, we’ve sent you a link to each one. Check your inbox (and spam folder).';

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ success: false, message: 'Invalid request' }, { status: 400 }); }
  if (clean(body.website, 200)) return NextResponse.json({ success: true, message: DONE });

  const email = clean(body.email, 254).toLowerCase();
  if (!isEmail(email)) return NextResponse.json({ success: false, message: 'Please enter a valid email.' }, { status: 400 });

  const captcha = await verifyRecaptcha(body.recaptchaToken, 'quiz_recover', clientIp(req));
  if (!captcha.ok) return NextResponse.json({ success: false, message: RECAPTCHA_FAIL_MESSAGE }, { status: 400 });

  try {
    await connectDB();
    const results = (await QuizResult.find({ kind: 'self', email }).sort({ submittedAt: -1 }).limit(10).select('code primary submittedAt').lean()) as unknown as { code: string; primary?: string; submittedAt: Date }[];
    // One entry per distinct result (taking the quiz twice with identical answers gives the same code).
    const unique = results.filter((r, i) => r.code && results.findIndex((x) => x.code === r.code) === i).slice(0, 5);
    if (unique.length) await sendMail({ to: email, ...recoverEmail(unique) });
    return NextResponse.json({ success: true, message: DONE });
  } catch (err) {
    console.error('Quiz recover error:', err);
    return NextResponse.json({ success: false, message: 'Something went wrong. Please try again later.' }, { status: 500 });
  }
}
