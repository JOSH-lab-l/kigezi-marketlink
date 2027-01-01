'use client';

import { useState } from 'react';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { cn } from '@/lib/utils/format';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useLanguage } from '@/i18n/useLanguage';

export function ContactForm() {
  const { t } = useLanguage();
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

    if (message.trim().length < 10) {
      setFeedback({
        type: 'err',
        text: t('contact.minCharsError'),
      });
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/v1/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || t('contact.sendError') });
      } else {
        setFeedback({ type: 'ok', text: json.message || t('contact.sendSuccess') });
        setName('');
        setEmail('');
        setPhone('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setFeedback({ type: 'err', text: t('common.networkError') });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 border border-line bg-white p-7 sm:p-9"
    >
      <div>
        <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink sm:text-3xl">
          {t('contact.formTitle')}
        </h2>
        <p className="mt-1.5 text-sm text-muted">
          {t('contact.formSub')}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="contact-name" className="text-xs font-semibold text-ink">
            {t('contact.fullName')}
          </label>
          <Input
            id="contact-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('contact.fullNamePlaceholder')}
            required
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="contact-email" className="text-xs font-semibold text-ink">
            {t('contact.emailAddress')}
          </label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('contact.emailPlaceholder')}
            required
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="contact-phone" className="text-xs font-semibold text-ink">
            {t('contact.phoneOptional')}
          </label>
          <Input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t('productDetail.phonePlaceholder')}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="contact-subject" className="text-xs font-semibold text-ink">
            {t('contact.subject')}
          </label>
          <Input
            id="contact-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={t('contact.subjectPlaceholder')}
            required
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-message" className="text-xs font-semibold text-ink">
          {t('contact.message')}
        </label>
        <textarea
          id="contact-message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          minLength={10}
          placeholder={t('contact.messagePlaceholder')}
          className="w-full rounded-none border border-line-strong bg-ivory p-3.5 text-sm text-ink placeholder:text-muted/80 transition-colors focus:border-raspberry focus:bg-white focus:outline-none focus:ring-2 focus:ring-raspberry/15"
        />
      </div>

      <Button type="submit" variant="primary" size="lg" loading={busy}>
        <Send className="h-4 w-4" aria-hidden="true" />
        {t('contact.submitButton')}
      </Button>

      {feedback && (
        <div
          role={feedback.type === 'ok' ? 'status' : 'alert'}
          className={cn(
            'flex items-start gap-2.5 border px-4 py-3 text-sm font-medium',
            feedback.type === 'ok'
              ? 'border-raspberry/25 bg-cream text-raspberry'
              : 'border-red-200 bg-red-50 text-red-800'
          )}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}
    </form>
  );
}
