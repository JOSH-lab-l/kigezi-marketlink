'use client';

import { useState } from 'react';

export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setBusy(true);
    try {
      const res = await fetch('/api/v1/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || 'Could not send message.' });
      } else {
        setFeedback({ type: 'ok', text: json.message || 'Message received.' });
        setName('');
        setEmail('');
        setPhone('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setFeedback({ type: 'err', text: 'Network error. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-line bg-white p-6">
      <h2 className="font-display text-xl font-semibold text-ink">Send a message</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-medium text-muted">
          Full name
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="h-11 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-forest focus:outline-none"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted">
          Email address
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="h-11 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-forest focus:outline-none"
          />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-medium text-muted">
          Phone (optional)
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+256 7XX XXX XXX"
            className="h-11 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-forest focus:outline-none"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted">
          Subject
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
            className="h-11 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-forest focus:outline-none"
          />
        </label>
      </div>
      <label className="block space-y-1 text-xs font-medium text-muted">
        Message
        <textarea
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          minLength={10}
          className="w-full rounded-lg border border-line p-3 text-sm text-ink focus:border-forest focus:outline-none"
        />
      </label>

      <button
        type="submit"
        disabled={busy}
        className="h-11 rounded-lg bg-forest px-6 text-sm font-semibold text-white transition-colors hover:bg-forest-deep disabled:opacity-60"
      >
        {busy ? 'Sending…' : 'Submit enquiry'}
      </button>

      {feedback && (
        <p className={feedback.type === 'ok' ? 'text-sm font-medium text-forest' : 'text-sm font-medium text-red-700'}>
          {feedback.text}
        </p>
      )}
    </form>
  );
}
