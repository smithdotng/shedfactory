'use client';

import { useState } from 'react';
import { track } from '@/lib/analytics';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://shedfactory.co';

/** Share a result link: the phone's share sheet where available, otherwise a menu of apps. */
export default function ShareResult({ code, typeOne, label = 'Share my result' }: { code: string; typeOne: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const url = `${SITE}/quiz/r/${code}`;
  const text = `I took the People Framework quiz: I'm ${typeOne}. Where do you fit?`;
  const enc = encodeURIComponent;

  async function share() {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try { await navigator.share({ title: 'My People Framework result', text, url }); track('share', { method: 'native', content_type: 'quiz_result' }); return; }
      catch (e) { if ((e as Error).name === 'AbortError') return; }
    }
    setOpen(!open);
  }
  async function copyLink() {
    track('share', { method: 'copy_link', content_type: 'quiz_result' });
    try { await navigator.clipboard.writeText(url); setMsg('Link copied'); } catch { setMsg(url); }
  }

  return (
    <div className="pfq-share">
      <button type="button" className="btn btn--ghost" onClick={share} aria-expanded={open}>{label}</button>
      {open && (
        <div className="pfq-share-menu">
          <a href={`https://wa.me/?text=${enc(`${text} ${url}`)}`} target="_blank" rel="noopener noreferrer" onClick={() => track('share', { method: 'whatsapp', content_type: 'quiz_result' })}>WhatsApp</a>
          <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`} target="_blank" rel="noopener noreferrer" onClick={() => track('share', { method: 'linkedin', content_type: 'quiz_result' })}>LinkedIn</a>
          <a href={`https://x.com/intent/post?text=${enc(text)}&url=${enc(url)}`} target="_blank" rel="noopener noreferrer" onClick={() => track('share', { method: 'x', content_type: 'quiz_result' })}>X</a>
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`} target="_blank" rel="noopener noreferrer" onClick={() => track('share', { method: 'facebook', content_type: 'quiz_result' })}>Facebook</a>
          <a href={`mailto:?subject=${enc('My People Framework result')}&body=${enc(`${text}\n\n${url}`)}`} onClick={() => track('share', { method: 'email', content_type: 'quiz_result' })}>Email</a>
          <button type="button" onClick={copyLink}>Copy link</button>
        </div>
      )}
      {msg && <span className="muted pfq-small" role="status" style={{ overflowWrap: 'anywhere' }}>{msg}</span>}
    </div>
  );
}
