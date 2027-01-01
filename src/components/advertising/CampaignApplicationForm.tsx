'use client';

import { useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type { AdvertisingPackage } from '@/types/database';
import { cn, formatUGX } from '@/lib/utils/format';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';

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
    <form
      onSubmit={handleSubmit}
      className="space-y-6 border border-line bg-white p-6 sm:p-8 lg:p-10"
    >
      <div>
        <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink sm:text-3xl">
          Apply for an advertising campaign
        </h2>
        <p className="mt-1.5 text-sm text-muted">
          You must be signed in to submit a campaign application. Subscriptions are never marked paid automatically without verified confirmation.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="ad-campaign-name" className="text-xs font-semibold text-ink">
            Campaign name
          </label>
          <Input
            id="ad-campaign-name"
            type="text"
            value={campaignName}
            onChange={(e) => setCampaignName(e.target.value)}
            required
            placeholder="e.g., Seasonal Irish Potato Supply"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="ad-package" className="text-xs font-semibold text-ink">
            Package
          </label>
          <Select
            id="ad-package"
            value={packageId}
            onChange={(e) => setPackageId(e.target.value)}
            required
          >
            {packages.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>
                {pkg.name} — {formatUGX(pkg.monthly_price)}/month
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="ad-target-url" className="text-xs font-semibold text-ink">
            Destination URL (optional)
          </label>
          <Input
            id="ad-target-url"
            type="text"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="/businesses/your-business"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="ad-payment-ref" className="text-xs font-semibold text-ink">
            Manual payment reference (optional)
          </label>
          <Input
            id="ad-payment-ref"
            type="text"
            value={paymentReference}
            onChange={(e) => setPaymentReference(e.target.value)}
            placeholder="Leave blank if unpaid"
          />
        </div>
      </div>

      <Button type="submit" variant="primary" size="lg" loading={busy}>
        Submit campaign application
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
