'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart, MessageCircle, Send } from 'lucide-react';
import type { Product } from '@/types/database';
import { buildWhatsAppLink, formatNumber, formatUGX } from '@/lib/utils/format';

interface ProductPurchasePanelProps {
  product: Product;
  isAuthenticated: boolean;
  supabaseConfigured: boolean;
}

export function ProductPurchasePanel({
  product,
  isAuthenticated,
  supabaseConfigured,
}: ProductPurchasePanelProps) {
  const minQty = Math.max(1, product.minimum_order_quantity || 1);
  const [quantity, setQuantity] = useState<number>(minQty);
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [orderBusy, setOrderBusy] = useState(false);
  const [orderFeedback, setOrderFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [enquiryText, setEnquiryText] = useState('');
  const [enquiryBusy, setEnquiryBusy] = useState(false);
  const [enquiryFeedback, setEnquiryFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [favSaved, setFavSaved] = useState(false);
  const [favFeedback, setFavFeedback] = useState<string | null>(null);

  const estimatedTotal = quantity * product.price;
  const waLink = buildWhatsAppLink(
    product.seller?.phone,
    `Hello, I saw "${product.name}" on Kigezi MarketLink (${formatUGX(product.price)} / ${product.unit}) and would like to enquire about ${quantity} ${product.unit}.`
  );

  async function handleOrderSubmit(e: React.FormEvent) {
    e.preventDefault();
    setOrderFeedback(null);

    if (quantity < minQty) {
      setOrderFeedback({ type: 'err', text: `Minimum order quantity is ${minQty} ${product.unit}.` });
      return;
    }
    if (quantity > product.available_quantity) {
      setOrderFeedback({ type: 'err', text: `Only ${product.available_quantity} ${product.unit} currently available.` });
      return;
    }

    setOrderBusy(true);
    try {
      const res = await fetch('/api/v1/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: product.id,
          quantity,
          delivery_location: deliveryLocation,
          buyer_phone: buyerPhone,
          notes: notes || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setOrderFeedback({ type: 'err', text: json.error || 'Could not submit purchase request.' });
      } else {
        setOrderFeedback({
          type: 'ok',
          text: `Purchase request ${json.order?.order_number || ''} submitted. Payment is arranged directly with the seller.`,
        });
        setNotes('');
      }
    } catch {
      setOrderFeedback({ type: 'err', text: 'Network error. Please try again.' });
    } finally {
      setOrderBusy(false);
    }
  }

  async function handleEnquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnquiryFeedback(null);
    setEnquiryBusy(true);
    try {
      const res = await fetch('/api/v1/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: product.id,
          seller_id: product.seller_id,
          quantity_requested: quantity,
          message: enquiryText,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setEnquiryFeedback({ type: 'err', text: json.error || 'Could not send enquiry.' });
      } else {
        setEnquiryFeedback({ type: 'ok', text: 'Enquiry sent to the seller.' });
        setEnquiryText('');
      }
    } catch {
      setEnquiryFeedback({ type: 'err', text: 'Network error. Please try again.' });
    } finally {
      setEnquiryBusy(false);
    }
  }

  async function handleToggleFavourite() {
    setFavFeedback(null);
    try {
      const res = await fetch(
        favSaved ? `/api/v1/favourites?product_id=${encodeURIComponent(product.id)}` : '/api/v1/favourites',
        {
          method: favSaved ? 'DELETE' : 'POST',
          headers: favSaved ? undefined : { 'Content-Type': 'application/json' },
          body: favSaved ? undefined : JSON.stringify({ product_id: product.id }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        setFavFeedback(json.error || 'Sign in with Supabase configured to save favourites.');
        return;
      }
      setFavSaved(!favSaved);
    } catch {
      setFavFeedback('Network error updating favourites.');
    }
  }

  return (
    <div className="space-y-6 rounded-xl border border-line bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
        <div>
          <p className="font-mono text-2xl font-semibold text-forest tabular-nums">
            {formatUGX(product.price)}
          </p>
          <p className="mt-0.5 text-sm text-muted">
            per {product.unit} · Min order {formatNumber(minQty)} {product.unit}
          </p>
        </div>
        <button
          type="button"
          onClick={handleToggleFavourite}
          aria-label={favSaved ? 'Remove from favourites' : 'Save to favourites'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-forest transition-colors hover:bg-cream"
        >
          <Heart className={favSaved ? 'h-4 w-4 fill-forest' : 'h-4 w-4'} />
        </button>
      </div>

      {favFeedback && <p className="text-xs text-muted">{favFeedback}</p>}

      <div className="space-y-1 text-sm">
        <p className="text-ink">
          Stock available:{' '}
          <span className="font-mono font-medium tabular-nums">
            {formatNumber(product.available_quantity)} {product.unit}
          </span>
        </p>
        <p className="text-muted">
          Seller: <span className="font-medium text-ink">{product.seller?.full_name || 'Local Seller'}</span>
          {product.seller?.seller_verification_status === 'verified' ? ' · Verified seller' : ' · Unverified'}
        </p>
        {product.is_demo && (
          <p className="text-xs font-medium text-forest pt-1">
            Demonstration listing — live ordering activates once Supabase is connected.
          </p>
        )}
      </div>

      <form onSubmit={handleOrderSubmit} className="space-y-3 border-t border-line pt-4">
        <p className="text-sm font-semibold text-ink">Submit purchase request</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs font-medium text-muted">
            Quantity ({product.unit})
            <input
              type="number"
              min={minQty}
              max={Math.max(minQty, product.available_quantity)}
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || minQty))}
              required
              className="h-10 w-full rounded-lg border border-line px-3 text-sm font-mono text-ink tabular-nums focus:border-forest focus:outline-none"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-muted">
            Your phone
            <input
              type="tel"
              value={buyerPhone}
              onChange={(e) => setBuyerPhone(e.target.value)}
              placeholder="+256 7XX XXX XXX"
              required
              className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-forest focus:outline-none"
            />
          </label>
        </div>
        <label className="block space-y-1 text-xs font-medium text-muted">
          Pickup or delivery location
          <input
            type="text"
            value={deliveryLocation}
            onChange={(e) => setDeliveryLocation(e.target.value)}
            placeholder="e.g., Kabale Central Market or Mwanjari"
            required
            className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-forest focus:outline-none"
          />
        </label>
        <label className="block space-y-1 text-xs font-medium text-muted">
          Notes (optional)
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Preferred pickup date or packing details"
            className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-forest focus:outline-none"
          />
        </label>

        <div className="flex items-center justify-between pt-1 text-sm">
          <span className="text-muted">Estimated total</span>
          <span className="font-mono font-semibold text-forest tabular-nums">{formatUGX(estimatedTotal)}</span>
        </div>
        <p className="text-xs text-muted">
          Payment is arranged directly between buyer and seller. Online Mobile Money is planned for a future release.
        </p>

        {!supabaseConfigured ? (
          <button
            type="submit"
            disabled={orderBusy}
            className="h-11 w-full rounded-lg bg-forest px-4 text-sm font-semibold text-white transition-colors hover:bg-forest-deep disabled:opacity-60"
          >
            {orderBusy ? 'Checking…' : 'Request order (requires Supabase)'}
          </button>
        ) : !isAuthenticated ? (
          <Link
            href="/auth/login"
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-forest px-4 text-sm font-semibold text-white hover:bg-forest-deep"
          >
            Sign in to request order
          </Link>
        ) : (
          <button
            type="submit"
            disabled={orderBusy || product.status !== 'available'}
            className="h-11 w-full rounded-lg bg-forest px-4 text-sm font-semibold text-white transition-colors hover:bg-forest-deep disabled:opacity-60"
          >
            {orderBusy ? 'Submitting…' : 'Submit purchase request'}
          </button>
        )}

        {orderFeedback && (
          <p className={orderFeedback.type === 'ok' ? 'text-xs font-medium text-forest' : 'text-xs font-medium text-red-700'}>
            {orderFeedback.text}
          </p>
        )}
      </form>

      {waLink && (
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-forest px-4 text-sm font-semibold text-forest transition-colors hover:bg-cream"
        >
          <MessageCircle className="h-4 w-4" />
          Enquire via WhatsApp
        </a>
      )}

      <form onSubmit={handleEnquirySubmit} className="space-y-2.5 border-t border-line pt-4">
        <p className="text-sm font-semibold text-ink">Ask seller a question</p>
        <textarea
          value={enquiryText}
          onChange={(e) => setEnquiryText(e.target.value)}
          rows={2}
          required
          placeholder="Ask about harvest date, bulk discounts, or transport..."
          className="w-full rounded-lg border border-line p-3 text-sm text-ink focus:border-forest focus:outline-none"
        />
        <button
          type="submit"
          disabled={enquiryBusy}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-cream/60 px-4 text-sm font-medium text-forest transition-colors hover:bg-cream disabled:opacity-60"
        >
          <Send className="h-3.5 w-3.5" />
          {enquiryBusy ? 'Sending…' : 'Send enquiry'}
        </button>
        {enquiryFeedback && (
          <p className={enquiryFeedback.type === 'ok' ? 'text-xs font-medium text-forest' : 'text-xs font-medium text-red-700'}>
            {enquiryFeedback.text}
          </p>
        )}
      </form>
    </div>
  );
}
