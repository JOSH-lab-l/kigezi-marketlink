'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Send,
  ShieldCheck,
} from 'lucide-react';
import type { Product } from '@/types/database';
import { buildWhatsAppLink, cn, formatNumber, formatUGX } from '@/lib/utils/format';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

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
  const maxQty = Math.max(minQty, product.available_quantity);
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
      setOrderFeedback({
        type: 'err',
        text: `Only ${product.available_quantity} ${product.unit} currently available.`,
      });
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
        favSaved
          ? `/api/v1/favourites?product_id=${encodeURIComponent(product.id)}`
          : '/api/v1/favourites',
        {
          method: favSaved ? 'DELETE' : 'POST',
          headers: favSaved ? undefined : { 'Content-Type': 'application/json' },
          body: favSaved ? undefined : JSON.stringify({ product_id: product.id }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        setFavFeedback(json.error || 'Sign in to save favourites.');
        return;
      }
      setFavSaved(!favSaved);
    } catch {
      setFavFeedback('Network error updating favourites.');
    }
  }

  const available = product.status === 'available' && product.available_quantity > 0;

  return (
    <div className="space-y-6 border border-line bg-white p-6 sm:p-7">
      <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="font-mono text-3xl font-semibold text-raspberry tabular-nums leading-none">
            {formatUGX(product.price)}
          </p>
          <p className="mt-2 text-sm text-muted">
            per {product.unit} · Minimum order {formatNumber(minQty)} {product.unit}
          </p>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={handleToggleFavourite}
          aria-label={favSaved ? 'Remove from favourites' : 'Save to favourites'}
          aria-pressed={favSaved}
          className={cn(
            'inline-flex h-11 w-11 items-center justify-center rounded-none border transition-colors cursor-pointer shrink-0',
            favSaved
              ? 'border-raspberry bg-cream text-raspberry'
              : 'border-line text-muted hover:border-raspberry hover:text-raspberry'
          )}
        >
          <Heart className={cn('h-5 w-5', favSaved && 'fill-raspberry')} aria-hidden="true" />
        </motion.button>
      </div>

      {favFeedback && <p className="text-xs font-medium text-muted">{favFeedback}</p>}

      <div className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-3">
          <span className="text-muted">Availability</span>
          <span
            className={cn(
              'font-mono text-sm font-semibold tabular-nums',
              available ? 'text-raspberry' : 'text-red-700'
            )}
          >
            {available
              ? `${formatNumber(product.available_quantity)} ${product.unit} in stock`
              : 'Out of stock'}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-muted">Seller</span>
          <span className="inline-flex items-center gap-1.5 font-medium text-ink">
            {product.seller?.seller_verification_status === 'verified' && (
              <ShieldCheck className="h-4 w-4 text-raspberry shrink-0" aria-hidden="true" />
            )}
            <span>{product.seller?.full_name || 'Local Seller'}</span>
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-muted">Verification</span>
          <span className={product.seller?.seller_verification_status === 'verified' ? 'font-medium text-raspberry' : 'text-muted'}>
            {product.seller?.seller_verification_status === 'verified'
              ? 'Verified seller'
              : 'Pending verification'}
          </span>
        </div>
        {product.is_demo && (
          <p className="bg-cream px-3 py-2 text-xs font-medium text-raspberry">
            Demonstration listing — live ordering activates once Supabase is connected.
          </p>
        )}
      </div>

      <form onSubmit={handleOrderSubmit} className="space-y-4 border-t border-line pt-5">
        <p className="font-display text-base font-semibold text-ink">Submit purchase request</p>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="order-qty" className="text-xs font-semibold text-muted">
              Quantity ({product.unit})
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(minQty, q - 1))}
                disabled={quantity <= minQty}
                className="inline-flex h-11 w-10 items-center justify-center rounded-none border border-line-strong bg-ivory text-ink hover:border-raspberry hover:text-raspberry disabled:opacity-40 cursor-pointer shrink-0"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <Input
                id="order-qty"
                type="number"
                min={minQty}
                max={maxQty}
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || minQty))}
                required
                className="px-2 text-center font-mono tabular-nums"
              />
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                disabled={quantity >= maxQty}
                className="inline-flex h-11 w-10 items-center justify-center rounded-none border border-line-strong bg-ivory text-ink hover:border-raspberry hover:text-raspberry disabled:opacity-40 cursor-pointer shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="order-phone" className="text-xs font-semibold text-muted">
              Your phone
            </label>
            <Input
              id="order-phone"
              type="tel"
              value={buyerPhone}
              onChange={(e) => setBuyerPhone(e.target.value)}
              placeholder="+256 7XX XXX XXX"
              required
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="order-location" className="text-xs font-semibold text-muted">
            Pickup or delivery location
          </label>
          <Input
            id="order-location"
            type="text"
            value={deliveryLocation}
            onChange={(e) => setDeliveryLocation(e.target.value)}
            placeholder="e.g., Kabale Central Market or Mwanjari"
            required
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="order-notes" className="text-xs font-semibold text-muted">
            Notes (optional)
          </label>
          <Input
            id="order-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Preferred pickup date or packing details"
          />
        </div>

        <div className="flex items-center justify-between bg-stone px-4 py-3 text-sm">
          <span className="text-muted">Estimated total</span>
          <span className="font-mono text-base font-semibold text-raspberry tabular-nums">
            {formatUGX(estimatedTotal)}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-muted">
          Payment is arranged directly between buyer and seller. Online Mobile Money is not yet live.
        </p>

        {!supabaseConfigured ? (
          <Button type="submit" variant="primary" size="lg" loading={orderBusy} className="w-full">
            Request order (requires Supabase)
          </Button>
        ) : !isAuthenticated ? (
          <Link
            href="/auth/login"
            className={buttonClasses({ variant: 'primary', size: 'lg', className: 'w-full' })}
          >
            Sign in to request order
          </Link>
        ) : (
          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={orderBusy}
            disabled={!available}
            className="w-full"
          >
            Submit purchase request
          </Button>
        )}

        {orderFeedback && (
          <div
            role={orderFeedback.type === 'ok' ? 'status' : 'alert'}
            className={cn(
              'flex items-start gap-2 border px-3.5 py-2.5 text-xs font-medium',
              orderFeedback.type === 'ok'
                ? 'border-raspberry/25 bg-cream text-raspberry'
                : 'border-red-200 bg-red-50 text-red-800'
            )}
          >
            {orderFeedback.type === 'ok' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{orderFeedback.text}</span>
          </div>
        )}
      </form>

      {waLink && (
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses({ variant: 'outline', size: 'md', className: 'w-full' })}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Enquire via WhatsApp
        </a>
      )}

      <form onSubmit={handleEnquirySubmit} className="space-y-3 border-t border-line pt-5">
        <label htmlFor="seller-enquiry" className="block font-display text-base font-semibold text-ink">
          Ask seller a question
        </label>
        <textarea
          id="seller-enquiry"
          value={enquiryText}
          onChange={(e) => setEnquiryText(e.target.value)}
          rows={3}
          required
          placeholder="Ask about harvest date, bulk pricing, or transport options..."
          className="w-full rounded-none border border-line-strong bg-ivory p-3.5 text-sm text-ink placeholder:text-muted/80 transition-colors focus:border-raspberry focus:bg-white focus:outline-none focus:ring-2 focus:ring-raspberry/15"
        />
        <Button type="submit" variant="secondary" size="md" loading={enquiryBusy}>
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          Send enquiry
        </Button>

        {enquiryFeedback && (
          <div
            role={enquiryFeedback.type === 'ok' ? 'status' : 'alert'}
            className={cn(
              'flex items-start gap-2 border px-3.5 py-2.5 text-xs font-medium',
              enquiryFeedback.type === 'ok'
                ? 'border-raspberry/25 bg-cream text-raspberry'
                : 'border-red-200 bg-red-50 text-red-800'
            )}
          >
            {enquiryFeedback.type === 'ok' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{enquiryFeedback.text}</span>
          </div>
        )}
      </form>
    </div>
  );
}
