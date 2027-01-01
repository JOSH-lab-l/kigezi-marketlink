'use client';

import { useState } from 'react';
import type { AdvertisingCampaign, AuditLog, Business, Product } from '@/types/database';
import { formatDate, formatUGX } from '@/lib/utils/format';

interface AdminModerationClientProps {
  products: Product[];
  businesses: Business[];
  campaigns: AdvertisingCampaign[];
  auditLogs: AuditLog[];
}

export function AdminModerationClient({
  products: initialProducts,
  businesses: initialBusinesses,
  campaigns: initialCampaigns,
  auditLogs,
}: AdminModerationClientProps) {
  const [products, setProducts] = useState(initialProducts);
  const [businesses, setBusinesses] = useState(initialBusinesses);
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function moderate(
    entity_type: 'product' | 'business' | 'campaign',
    entity_id: string,
    action: 'approve' | 'reject' | 'verify' | 'suspend' | 'mark_paid'
  ) {
    setFeedback(null);
    const res = await fetch('/api/v1/admin/moderation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entity_type, entity_id, action }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback({ type: 'err', text: json.error || 'Moderation failed.' });
      return;
    }

    if (entity_type === 'product') {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === entity_id
            ? { ...p, approval_status: action === 'approve' ? 'approved' : 'rejected' }
            : p
        )
      );
    } else if (entity_type === 'business') {
      setBusinesses((prev) =>
        prev.map((b) =>
          b.id === entity_id
            ? {
                ...b,
                verification_status: action === 'verify' ? 'verified' : action === 'reject' ? 'rejected' : b.verification_status,
                status: action === 'suspend' ? 'suspended' : b.status,
              }
            : b
        )
      );
    } else if (entity_type === 'campaign') {
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === entity_id
            ? {
                ...c,
                status: action === 'mark_paid' ? 'active' : action === 'approve' ? 'approved' : 'rejected',
                payment_status: action === 'mark_paid' ? 'verified_paid' : c.payment_status,
              }
            : c
        )
      );
    }

    setFeedback({ type: 'ok', text: `Recorded ${entity_type} ${action} and saved to audit log.` });
  }

  return (
    <div className="space-y-8">
      {feedback && (
        <div
          className={
            feedback.type === 'ok'
              ? 'rounded-lg border border-raspberry/30 bg-cream px-4 py-3 text-sm font-medium text-raspberry'
              : 'rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700'
          }
        >
          {feedback.text}
        </div>
      )}

      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-ink">Product Moderation</h2>
        {products.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No listings awaiting review.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs text-muted">
                <tr>
                  <th className="py-2 pr-4 font-medium">Product</th>
                  <th className="py-2 pr-4 font-medium text-right">Price</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-medium text-ink">{p.name}</td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums">{formatUGX(Number(p.price))}</td>
                    <td className="py-3 pr-4 text-xs text-muted">{p.approval_status}</td>
                    <td className="py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => moderate('product', p.id, 'approve')}
                        className="text-xs font-semibold text-raspberry hover:underline"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => moderate('product', p.id, 'reject')}
                        className="text-xs font-semibold text-red-700 hover:underline"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-ink">Business Verification</h2>
        {businesses.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No registered businesses yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs text-muted">
                <tr>
                  <th className="py-2 pr-4 font-medium">Business</th>
                  <th className="py-2 pr-4 font-medium">Verification</th>
                  <th className="py-2 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {businesses.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-4 font-medium text-ink">{b.name}</td>
                    <td className="py-3 pr-4 text-xs text-muted">{b.verification_status} · {b.status}</td>
                    <td className="py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => moderate('business', b.id, 'verify')}
                        className="text-xs font-semibold text-raspberry hover:underline"
                      >
                        Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => moderate('business', b.id, 'suspend')}
                        className="text-xs font-semibold text-red-700 hover:underline"
                      >
                        Suspend
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-ink">Advertising Campaigns</h2>
        {campaigns.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No advertising campaigns submitted yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs text-muted">
                <tr>
                  <th className="py-2 pr-4 font-medium">Campaign</th>
                  <th className="py-2 pr-4 font-medium">Payment</th>
                  <th className="py-2 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {campaigns.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 pr-4 font-medium text-ink">{c.campaign_name}</td>
                    <td className="py-3 pr-4 text-xs text-muted">{c.status} · {c.payment_status}</td>
                    <td className="py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => moderate('campaign', c.id, 'approve')}
                        className="text-xs font-semibold text-raspberry hover:underline"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => moderate('campaign', c.id, 'mark_paid')}
                        className="text-xs font-semibold text-raspberry hover:underline"
                      >
                        Verify Paid
                      </button>
                      <button
                        type="button"
                        onClick={() => moderate('campaign', c.id, 'reject')}
                        className="text-xs font-semibold text-red-700 hover:underline"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-ink">Recent Audit Logs</h2>
        {auditLogs.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No moderation actions recorded yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line text-xs text-muted">
            {auditLogs.map((log) => (
              <li key={log.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                <span className="font-mono text-ink">{log.action}</span>
                <span>{log.entity_type} · {formatDate(log.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
