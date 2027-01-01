'use client';

import { useState } from 'react';
import type { AdvertisingPackage } from '@/types/database';
import { formatUGX } from '@/lib/utils/format';

interface CampaignApplicationFormProps {
  packages: AdvertisingPackage[];
}

export function CampaignApplicationForm({ packages }: CampaignApplicationFormProps) {
  const [campaignName, setCampaignName] = useState('');
  const [packageId, setPackageId] = useState(packages[1]?.id || packages[0]?.id || '');
  const [targetUrl, setTargetUrl] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setBusy(true);
    try {
      const res = await fetch('/api/v1/advertising/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaign_name: campaignName,
          package_id: packageId,
          target_url: targetUrl || undefined,
          payment_reference: paymentReference || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || 'Could not submit application.' });
      } else {
        setFeedback({
          type: 'ok',
          text: 'Campaign submitted for admin review. Payment status remains unpaid / awaiting verification until confirmed.',
        });
        setCampaignName('');
        setTargetUrl('');
        setPaymentReference('');
      }
    } catch {
      setFeedback({ type: 'err', text: 'Network error. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-line bg-white p-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink">Apply for an advertising campaign</h2>
        <p className="mt-1 text-sm text-muted">
          Campaigns are reviewed by an administrator. Subscriptions are never marked paid automatically without verified payment.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-medium text-muted">
          Campaign name
          <input
            type="text"
            value={campaignName}
            onChange={(e) => setCampaignName(e.target.value)}
            required
            placeholder="e.g., Seasonal Irish Potato Supply"
            className="h-11 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-forest focus:outline-none"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted">
          Package
          <select
            value={packageId}
            onChange={(e) => setPackageId(e.target.value)}
            required
            className="h-11 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-forest focus:outline-none"
          >
            {packages.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>
                {pkg.name} — {formatUGX(pkg.monthly_price)}/month
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-medium text-muted">
          Destination URL (optional)
          <input
            type="text"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="/businesses/your-business"
            className="h-11 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-forest focus:outline-none"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted">
          Manual payment reference (optional)
          <input
            type="text"
            value={paymentReference}
            onChange={(e) => setPaymentReference(e.target.value)}
            placeholder="Leave blank if unpaid"
            className="h-11 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-forest focus:outline-none"
          />
        </label>
      </div>
      <button
        type="submit"
        disabled={busy}
        className="h-11 rounded-lg bg-forest px-6 text-sm font-semibold text-white transition-colors hover:bg-forest-deep disabled:opacity-60"
      >
        {busy ? 'Submitting…' : 'Submit campaign application'}
      </button>
      {feedback && (
        <p className={feedback.type === 'ok' ? 'text-sm font-medium text-forest' : 'text-sm font-medium text-red-700'}>
          {feedback.text}
        </p>
      )}
    </form>
  );
}
