import { z } from 'zod';

const safePhoneRegex = /^\+?[0-9\s\-()]{9,20}$/;

export const productCreateSchema = z.object({
  name: z.string().trim().min(2, 'Product name must be at least 2 characters').max(120),
  description: z.string().trim().min(10, 'Add a helpful description (10+ characters)').max(2000),
  category_id: z.string().min(1, 'Select a product category'),
  location_id: z.string().optional().nullable(),
  business_id: z.string().optional().nullable(),
  price: z.coerce.number().positive('Price must be greater than UGX 0').max(1_000_000_000),
  unit: z.string().trim().min(1, 'Specify measurement unit (e.g. kg, 100kg bag, crate)').max(40),
  available_quantity: z.coerce.number().min(0, 'Stock cannot be negative').max(1_000_000),
  minimum_order_quantity: z.coerce.number().positive('Minimum order must be > 0').max(100_000),
  status: z.enum(['available', 'out_of_stock', 'archived']).default('available'),
});

export const productUpdateSchema = productCreateSchema.partial();

export const orderCreateSchema = z.object({
  product_id: z.string().uuid('Valid product ID is required'),
  quantity: z.coerce.number().positive('Quantity must be greater than zero').max(100_000),
  delivery_location: z.string().trim().min(2, 'Enter pickup or delivery location').max(240),
  buyer_phone: z.string().trim().regex(safePhoneRegex, 'Enter a valid phone number'),
  notes: z.string().trim().max(500).optional(),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum([
    'accepted',
    'rejected',
    'processing',
    'ready_for_collection',
    'completed',
    'cancelled',
  ]),
});

export const enquiryCreateSchema = z.object({
  product_id: z.string().uuid().optional().nullable(),
  seller_id: z.string().uuid('Valid seller ID is required'),
  message: z.string().trim().min(5, 'Message must be at least 5 characters').max(1200),
  quantity_requested: z.coerce.number().positive().max(100_000).optional().nullable(),
});

export const enquiryReplySchema = z.object({
  seller_response: z.string().trim().min(2, 'Reply cannot be empty').max(1200),
  status: z.enum(['responded', 'closed']).default('responded'),
});

export const businessCreateSchema = z.object({
  name: z.string().trim().min(2, 'Business name is required').max(120),
  description: z.string().trim().min(10, 'Describe your business (10+ characters)').max(2000),
  category: z.enum([
    'agricultural_supplier',
    'grocery_shop',
    'restaurant',
    'hotel',
    'guest_house',
    'tour_operator',
    'transport',
    'agricultural_inputs',
    'other',
  ]),
  location_id: z.string().optional().nullable(),
  address_line: z.string().trim().max(240).optional(),
  phone: z.string().trim().regex(safePhoneRegex, 'Valid phone number required').optional().or(z.literal('')),
  email: z.string().trim().email('Valid email required').optional().or(z.literal('')),
  whatsapp: z.string().trim().regex(safePhoneRegex, 'Valid WhatsApp number required').optional().or(z.literal('')),
  operating_hours: z.string().trim().max(120).optional(),
});

export const campaignCreateSchema = z.object({
  campaign_name: z.string().trim().min(3, 'Campaign name must be at least 3 characters').max(120),
  package_id: z.string().uuid('Select an advertising package'),
  business_id: z.string().uuid().optional().nullable(),
  target_url: z
    .string()
    .trim()
    .max(300)
    .refine(
      (val) => !val || val.startsWith('/') || val.startsWith('https://') || val.startsWith('http://'),
      'Target URL must start with /, http://, or https://'
    )
    .optional(),
  payment_reference: z.string().trim().max(120).optional(),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(100),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: z.string().trim().regex(safePhoneRegex, 'Invalid phone number').optional().or(z.literal('')),
  subject: z.string().trim().min(3, 'Please enter a subject').max(140),
  message: z.string().trim().min(10, 'Message should be at least 10 characters').max(2000),
});

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().regex(safePhoneRegex).optional().or(z.literal('')),
  district: z.string().trim().min(2).max(80).default('Kabale'),
  town: z.string().trim().max(80).optional(),
  preferred_locale: z.enum(['en', 'nyn']).default('en'),
});

export const aiChatSchema = z.object({
  message: z.string().trim().min(2, 'Ask a question about produce or businesses').max(500),
  locale: z.enum(['en', 'nyn']).optional().default('en'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().max(1000),
      })
    )
    .max(8)
    .optional()
    .default([]),
});

export const adminModerationSchema = z.object({
  entity_type: z.enum(['product', 'business', 'seller', 'campaign', 'user']),
  entity_id: z.string().uuid('Valid entity ID required'),
  action: z.enum(['approve', 'reject', 'suspend', 'reactivate', 'verify', 'mark_paid', 'toggle_featured']),
  note: z.string().trim().max(400).optional(),
});

export const registerSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().regex(safePhoneRegex, 'Enter a valid Ugandan phone number'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  intended_role: z.enum(['customer', 'seller', 'business_owner', 'advertiser']).default('customer'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});
