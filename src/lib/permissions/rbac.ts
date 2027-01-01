import type { AppRole, OrderStatus } from '@/types/database';

/** Roles a user may self-select during signup. NEVER includes 'admin'. */
export const SELF_ASSIGNABLE_ROLES: readonly AppRole[] = [
  'customer',
  'seller',
  'business_owner',
  'advertiser',
];

export function isSelfAssignableRole(role: string): role is Exclude<AppRole, 'admin'> {
  return (SELF_ASSIGNABLE_ROLES as readonly string[]).includes(role);
}

export function hasRole(roles: readonly AppRole[] | undefined, required: AppRole): boolean {
  if (!roles || roles.length === 0) return false;
  return roles.includes(required);
}

export function isAdmin(roles: readonly AppRole[] | undefined): boolean {
  return hasRole(roles, 'admin');
}

export function canManageSellerResources(roles: readonly AppRole[] | undefined): boolean {
  return hasRole(roles, 'seller') || hasRole(roles, 'business_owner') || isAdmin(roles);
}

export function canSubmitCampaign(roles: readonly AppRole[] | undefined): boolean {
  return hasRole(roles, 'advertiser') || hasRole(roles, 'business_owner') || isAdmin(roles);
}

/** Allowed state transitions enforced server-side AND in PostgreSQL RPCs. */
const SELLER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ['accepted', 'rejected'],
  accepted: ['processing', 'ready_for_collection', 'completed'],
  processing: ['ready_for_collection', 'completed'],
  ready_for_collection: ['completed'],
  completed: [],
  rejected: [],
  cancelled: [],
};

export function canTransitionOrder(params: {
  actorId: string;
  actorRoles: readonly AppRole[];
  buyerId: string;
  sellerId: string;
  currentStatus: OrderStatus;
  nextStatus: OrderStatus;
}): { allowed: boolean; reason?: string } {
  const { actorId, actorRoles, buyerId, sellerId, currentStatus, nextStatus } = params;

  if (['completed', 'rejected', 'cancelled'].includes(currentStatus)) {
    return { allowed: false, reason: `Order is already finalized as ${currentStatus}.` };
  }

  if (isAdmin(actorRoles)) {
    return { allowed: true };
  }

  if (nextStatus === 'cancelled') {
    if (actorId === buyerId && ['pending', 'accepted'].includes(currentStatus)) {
      return { allowed: true };
    }
    return { allowed: false, reason: 'Only the buyer may cancel while pending or accepted.' };
  }

  if (actorId === sellerId) {
    if (SELLER_TRANSITIONS[currentStatus].includes(nextStatus)) {
      return { allowed: true };
    }
    return {
      allowed: false,
      reason: `Cannot move order from ${currentStatus} to ${nextStatus}.`,
    };
  }

  return { allowed: false, reason: 'You are not authorized to modify this order.' };
}

/** Strict upload validation matching Supabase Storage bucket limits. */
export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_PRODUCT_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_PROFILE_IMAGE_BYTES = 2 * 1024 * 1024;

export function validateImageUpload(file: { type: string; size: number }, maxBytes = MAX_PRODUCT_IMAGE_BYTES): {
  valid: boolean;
  error?: string;
} {
  if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
    return { valid: false, error: 'Only JPEG, PNG, and WebP images are permitted.' };
  }
  if (file.size <= 0) {
    return { valid: false, error: 'Selected image file is empty.' };
  }
  if (file.size > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    return { valid: false, error: `Image must be ${maxMb} MB or smaller.` };
  }
  return { valid: true };
}
