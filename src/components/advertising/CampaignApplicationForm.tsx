'use client';

import { useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type { AdvertisingPackage } from '@/types/database';
import { cn, formatUGX } from '@/lib/utils/format';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { useLanguage } from '@/i18n/useLanguage';
import { getAdPackageLocalized } from '@/i18n/translate';

interface CampaignApplicationFormProps {
  packages: AdvertisingPackage[];
}

export function CampaignApplicationForm({ packages }: CampaignApplicationFormProps) {
  const { locale, t } = useLanguage();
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
        setFeedback({ type: 'err', text: json.error || t('advertising.submitError') });
      } else {
        setFeedback({
          type: 'ok',
          text: t('advertising.submitSuccess'),
        });
        setCampaignName('');
        setTargetUrl('');
        setPaymentReference('');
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
      className="space-y-6 border border-line bg-white p-6 sm:p-8 lg:p-10"
    >
      <div>
        <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink sm:text-3xl">
          {t('advertising.formTitle')}
        </h2>
        <p className="mt-1.5 text-sm text-muted">
          {t('advertising.formSub')}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="ad-campaign-name" className="text-xs font-semibold text-ink">
            {t('advertising.campaignName')}
          </label>
          <Input
            id="ad-campaign-name"
            type="text"
            value={campaignName}
            onChange={(e) => setCampaignName(e.target.value)}
            required
            placeholder={t('advertising.campaignPlaceholder')}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="ad-package" className="text-xs font-semibold text-ink">
            {t('advertising.packageLabel')}
          </label>
          <Select
            id="ad-package"
            value={packageId}
            onChange={(e) => setPackageId(e.target.value)}
            required
          >
            {packages.map((pkg) => {
              const localized = getAdPackageLocalized(locale, pkg);
              return (
                <option key={pkg.id} value={pkg.id}>
                  {t('advertising.perMonthOption', {
                    name: localized.name,
                    price: formatUGX(pkg.monthly_price),
                  })}
                </option>
              );
            })}
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="ad-target-url" className="text-xs font-semibold text-ink">
            {t('advertising.targetUrl')}
          </label>
          <Input
            id="ad-target-url"
            type="text"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder={t('advertising.targetUrlPlaceholder')}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="ad-payment-ref" className="text-xs font-semibold text-ink">
            {t('advertising.paymentRef')}
          </label>
          <Input
            id="ad-payment-ref"
            type="text"
            value={paymentReference}
            onChange={(e) => setPaymentReference(e.target.value)}
            placeholder={t('advertising.paymentRefPlaceholder')}
          />
        </div>
      </div>

      <Button type="submit" variant="primary" size="lg" loading={busy}>
        {t('advertising.submitButton')}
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
