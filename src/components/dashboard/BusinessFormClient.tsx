'use client';

import { useState } from 'react';
import type { BusinessCategory, LocationItem } from '@/types/database';
import { BUSINESS_CATEGORY_LABELS } from '@/lib/utils/format';

interface BusinessFormClientProps {
  locations: LocationItem[];
  supabaseConfigured: boolean;
}

const CATEGORIES = Object.keys(BUSINESS_CATEGORY_LABELS) as BusinessCategory[];

export function BusinessFormClient({ locations, supabaseConfigured }: BusinessFormClientProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<BusinessCategory>('agricultural_supplier');
  const [locationId, setLocationId] = useState(locations[0]?.id || '');
  const [addressLine, setAddressLine] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [operatingHours, setOperatingHours] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setBusy(true);
    try {
      const res = await fetch('/api/v1/businesses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          category,
          location_id: locationId || null,
          address_line: addressLine || undefined,
          phone: phone || undefined,
          whatsapp: whatsapp || undefined,
          email: email || undefined,
          operating_hours: operatingHours || undefined,
          description,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || 'Could not register business.' });
      } else {
        setFeedback({
          type: 'ok',
          text: 'Business registered. Verification status is pending administrator review.',
        });
        setName('');
        setDescription('');
      }
    } catch {
      setFeedback({ type: 'err', text: 'Network error. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-line bg-white p-6">
      <h1 className="font-display text-2xl font-bold text-ink">Register a Local Business</h1>
      <p className="text-sm text-muted">
        List your shop, restaurant, hotel, guest house, transport service, or agro-input business in the Kigezi directory.
      </p>

      {!supabaseConfigured && (
        <div className="rounded-lg border border-gold/50 bg-cream p-3 text-xs text-ink">
          Connect Supabase environment variables to persist business profiles.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-medium text-muted">
          Business name
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted">
          Category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as BusinessCategory)}
            className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{BUSINESS_CATEGORY_LABELS[c]}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-medium text-muted">
          Town &amp; District
          <select
            value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
            className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          >
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>{loc.town}, {loc.district}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-xs font-medium text-muted">
          Street / Landmark
          <input
            type="text"
            value={addressLine}
            onChange={(e) => setAddressLine(e.target.value)}
            className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="space-y-1 text-xs font-medium text-muted">
          Phone
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+256..."
            className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted">
          WhatsApp
          <input
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="+256..."
            className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted">
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          />
        </label>
      </div>

      <label className="block space-y-1 text-xs font-medium text-muted">
        Operating hours
        <input
          type="text"
          value={operatingHours}
          onChange={(e) => setOperatingHours(e.target.value)}
          placeholder="Mon–Sat, 8:00 AM – 6:00 PM"
          className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
        />
      </label>

      <label className="block space-y-1 text-xs font-medium text-muted">
        Description
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          minLength={10}
          className="w-full rounded-lg border border-line p-3 text-sm text-ink focus:border-raspberry focus:outline-none"
        />
      </label>

      <button
        type="submit"
        disabled={busy}
        className="h-11 rounded-lg bg-raspberry px-6 text-sm font-semibold text-white hover:bg-ink disabled:opacity-60"
      >
        {busy ? 'Submitting…' : 'Register business'}
      </button>

      {feedback && (
        <p className={feedback.type === 'ok' ? 'text-sm font-medium text-raspberry' : 'text-sm font-medium text-red-700'}>
          {feedback.text}
        </p>
      )}
    </form>
  );
}
