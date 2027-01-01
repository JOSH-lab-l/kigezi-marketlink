'use client';

import { useState } from 'react';
import type { Enquiry, LocationItem, Order, Product, ProductCategory } from '@/types/database';
import { formatUGX } from '@/lib/utils/format';
import { useLanguage } from '@/i18n/useLanguage';
import {
  getDistrictLabel,
  getOrderStatusLabel,
  getProductCategoryDisplayName,
  getStatusLabel,
} from '@/i18n/translate';

interface SellerStudioClientProps {
  categories: ProductCategory[];
  locations: LocationItem[];
  initialProducts: Product[];
  initialOrders: Order[];
  initialEnquiries: Enquiry[];
  supabaseConfigured: boolean;
}

export function SellerStudioClient({
  categories,
  locations,
  initialProducts,
  initialOrders,
  initialEnquiries,
  supabaseConfigured,
}: SellerStudioClientProps) {
  const { locale, t } = useLanguage();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [enquiries, setEnquiries] = useState<Enquiry[]>(initialEnquiries);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [locationId, setLocationId] = useState(locations[0]?.id || '');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState(() => t('extraLabels.sellerDefaultUnit'));
  const [quantity, setQuantity] = useState('10');
  const [minOrder, setMinOrder] = useState('1');
  const [busy, setBusy] = useState(false);

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setBusy(true);
    try {
      const res = await fetch('/api/v1/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          category_id: categoryId,
          location_id: locationId || null,
          price: Number(price),
          unit,
          available_quantity: Number(quantity),
          minimum_order_quantity: Number(minOrder),
          status: 'available',
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || t('seller.createFailed') });
      } else {
        setProducts((prev) => [json.product, ...prev]);
        setFeedback({
          type: 'ok',
          text: t('seller.createSuccess'),
        });
        setName('');
        setDescription('');
        setPrice('');
      }
    } catch {
      setFeedback({ type: 'err', text: t('seller.createNetworkError') });
    } finally {
      setBusy(false);
    }
  }

  async function handleArchiveProduct(id: string) {
    const res = await fetch(`/api/v1/products/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!res.ok) {
      setFeedback({ type: 'err', text: json.error || t('seller.archiveFailed') });
      return;
    }
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'archived' } : p))
    );
    setFeedback({ type: 'ok', text: t('seller.archiveSuccess') });
  }

  async function handleOrderStatus(id: string, status: Order['status']) {
    const res = await fetch(`/api/v1/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback({ type: 'err', text: json.error || t('seller.orderUpdateFailed') });
      return;
    }
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: json.order.status } : o))
    );
    setFeedback({
      type: 'ok',
      text: t('seller.orderUpdated', { status: getOrderStatusLabel(locale, status) }),
    });
  }

  async function handleEnquiryReply(id: string, reply: string) {
    const res = await fetch('/api/v1/enquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, seller_response: reply, status: 'responded' }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback({ type: 'err', text: json.error || t('seller.replyFailed') });
      return;
    }
    setEnquiries((prev) =>
      prev.map((eq) =>
        eq.id === id ? { ...eq, seller_response: reply, status: 'responded' } : eq
      )
    );
    setFeedback({ type: 'ok', text: t('seller.replySent') });
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">{t('seller.title')}</h1>
        <p className="mt-1 text-sm text-muted">
          {t('seller.subtitle')}
        </p>
      </div>

      {!supabaseConfigured && (
        <div className="rounded-xl border border-gold/50 bg-cream p-4 text-sm text-ink">
          {t('seller.previewNote')}
        </div>
      )}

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

      <form onSubmit={handleCreateProduct} className="space-y-4 rounded-xl border border-line bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-ink">{t('seller.publishTitle')}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-xs font-medium text-muted">
            {t('seller.productName')}
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder={t('seller.productPlaceholder')}
              className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-muted">
            {t('seller.category')}
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {getProductCategoryDisplayName(locale, c.name, c.slug)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-4">
          <label className="space-y-1 text-xs font-medium text-muted">
            {t('seller.priceUgx')}
            <input
              type="number"
              min="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm text-ink tabular-nums focus:border-raspberry focus:outline-none"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-muted">
            {t('seller.unit')}
            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              required
              placeholder={t('seller.unitPlaceholder')}
              className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-muted">
            {t('seller.stockQty')}
            <input
              type="number"
              min="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm text-ink tabular-nums focus:border-raspberry focus:outline-none"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-muted">
            {t('seller.minOrder')}
            <input
              type="number"
              min="1"
              value={minOrder}
              onChange={(e) => setMinOrder(e.target.value)}
              required
              className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm text-ink tabular-nums focus:border-raspberry focus:outline-none"
            />
          </label>
        </div>
        <label className="block space-y-1 text-xs font-medium text-muted">
          {t('seller.location')}
          <select
            value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
            className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          >
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.town}, {getDistrictLabel(locale, loc.district)}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1 text-xs font-medium text-muted">
          {t('seller.description')}
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            minLength={10}
            placeholder={t('seller.descriptionPlaceholder')}
            className="w-full rounded-lg border border-line p-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="h-10 rounded-lg bg-raspberry px-5 text-sm font-semibold text-white hover:bg-ink disabled:opacity-60 cursor-pointer"
        >
          {busy ? t('seller.publishing') : t('seller.createListing')}
        </button>
      </form>

      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-ink">
          {t('seller.yourListings', { count: products.length })}
        </h2>
        {products.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{t('seller.noListings')}</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs text-muted">
                <tr>
                  <th className="py-2 pr-4 font-medium">{t('seller.colProduct')}</th>
                  <th className="py-2 pr-4 font-medium text-right">{t('seller.colPrice')}</th>
                  <th className="py-2 pr-4 font-medium text-right">{t('seller.colStock')}</th>
                  <th className="py-2 pr-4 font-medium">{t('seller.colApproval')}</th>
                  <th className="py-2 font-medium text-right">{t('seller.colAction')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-medium text-ink">{p.name}</td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums text-raspberry">{formatUGX(Number(p.price))}</td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums">{p.available_quantity} {p.unit}</td>
                    <td className="py-3 pr-4 text-xs text-muted">
                      {getStatusLabel(locale, p.approval_status)} · {getStatusLabel(locale, p.status)}
                    </td>
                    <td className="py-3 text-right">
                      {p.status !== 'archived' && (
                        <button
                          type="button"
                          onClick={() => handleArchiveProduct(p.id)}
                          className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
                        >
                          {t('seller.archive')}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-ink">
          {t('seller.incomingOrders', { count: orders.length })}
        </h2>
        {orders.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{t('seller.noOrders')}</p>
        ) : (
          <div className="mt-4 space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="flex flex-col justify-between gap-3 border-b border-line pb-3 sm:flex-row sm:items-center">
                <div className="text-sm">
                  <p className="font-mono font-semibold text-ink">{o.order_number}</p>
                  <p className="text-xs text-muted">
                    {getOrderStatusLabel(locale, o.status)} · <span className="font-mono tabular-nums">{formatUGX(Number(o.total_amount))}</span>
                    {o.delivery_location ? ` · ${o.delivery_location}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {o.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleOrderStatus(o.id, 'accepted')}
                        className="rounded-lg bg-raspberry px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        {t('seller.accept')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOrderStatus(o.id, 'rejected')}
                        className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-red-700 cursor-pointer"
                      >
                        {t('seller.reject')}
                      </button>
                    </>
                  )}
                  {o.status === 'accepted' && (
                    <button
                      type="button"
                      onClick={() => handleOrderStatus(o.id, 'ready_for_collection')}
                      className="rounded-lg bg-raspberry px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      {t('seller.markReady')}
                    </button>
                  )}
                  {['processing', 'ready_for_collection'].includes(o.status) && (
                    <button
                      type="button"
                      onClick={() => handleOrderStatus(o.id, 'completed')}
                      className="rounded-lg bg-raspberry px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      {t('seller.markCompleted')}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-ink">
          {t('seller.customerEnquiries', { count: enquiries.length })}
        </h2>
        {enquiries.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{t('seller.noEnquiries')}</p>
        ) : (
          <div className="mt-4 space-y-4">
            {enquiries.map((eq) => (
              <div key={eq.id} className="space-y-2 border-b border-line pb-4 text-sm">
                <p className="font-medium text-ink">{eq.message}</p>
                <p className="text-xs text-muted">
                  {t('dashboard.statusPrefix', { status: getStatusLabel(locale, eq.status) })}
                </p>
                {eq.seller_response ? (
                  <p className="text-xs text-raspberry">
                    {t('seller.repliedPrefix', { reply: eq.seller_response })}
                  </p>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const input = new FormData(e.currentTarget).get('reply');
                      if (typeof input === 'string' && input.trim()) {
                        handleEnquiryReply(eq.id, input.trim());
                      }
                    }}
                    className="flex gap-2"
                  >
                    <input
                      name="reply"
                      type="text"
                      placeholder={t('seller.replyPlaceholder')}
                      required
                      className="h-9 flex-1 rounded-lg border border-line px-3 text-xs focus:border-raspberry focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-9 rounded-lg bg-raspberry px-3 text-xs font-semibold text-white cursor-pointer"
                    >
                      {t('seller.reply')}
                    </button>
                  </form>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
