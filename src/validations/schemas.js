import { z } from 'zod';

export const enquirySchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(120, 'Name must be under 120 characters.'),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone or WhatsApp number.')
    .max(25, 'Phone number looks too long.')
    .regex(/^[+\d\s()-]+$/, 'Phone number may only contain digits, spaces, +, -, or parentheses.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  package_id: z.string().optional().nullable(),
  destination_or_package: z
    .string()
    .trim()
    .min(2, 'Please enter or select a destination or tour package.')
    .max(180, 'Must be under 180 characters.'),
  preferred_travel_date: z.string().optional().nullable(),
  travellers_count: z.coerce
    .number()
    .int('Number of travellers must be a whole number.')
    .min(1, 'At least 1 traveller is required.')
    .max(100, 'For groups over 100, please contact us directly by phone.'),
  budget: z.string().trim().max(80, 'Budget note must be under 80 characters.').optional(),
  message: z
    .string()
    .trim()
    .max(1500, 'Message must be under 1500 characters.')
    .optional(),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Enter a valid administrator email.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

const customerEmail = z.string().trim().email('Enter a valid email address.');

const customerPassword = z
  .string()
  .min(10, 'Use at least 10 characters.')
  .regex(/[a-z]/, 'Include at least one lowercase letter.')
  .regex(/[A-Z]/, 'Include at least one uppercase letter.')
  .regex(/\d/, 'Include at least one number.');

export const customerRegistrationSchema = z
  .object({
    full_name: z.string().trim().min(2, 'Enter your full name.').max(120),
    email: customerEmail,
    mobile_number: z
      .string()
      .trim()
      .min(7, 'Enter a valid mobile number.')
      .max(25)
      .regex(/^[+\d\s()-]+$/, 'Use only digits, spaces, +, -, or parentheses.'),
    password: customerPassword,
    confirm_password: z.string().min(1, 'Confirm your password.'),
  })
  .refine((values) => values.password === values.confirm_password, {
    message: 'Passwords do not match.',
    path: ['confirm_password'],
  });

export const customerLoginSchema = z.object({
  email: customerEmail,
  password: z.string().min(1, 'Enter your password.'),
});

export const customerPasswordResetSchema = z
  .object({
    password: customerPassword,
    confirm_password: z.string().min(1, 'Confirm your new password.'),
  })
  .refine((values) => values.password === values.confirm_password, {
    message: 'Passwords do not match.',
    path: ['confirm_password'],
  });

export const customerProfileSchema = z.object({
  full_name: z.string().trim().min(2, 'Enter your full name.').max(120),
  mobile_number: z
    .string()
    .trim()
    .min(7, 'Enter a valid mobile number.')
    .max(25)
    .regex(/^[+\d\s()-]+$/, 'Use only digits, spaces, +, -, or parentheses.'),
});

export const itineraryDaySchema = z.object({
  day: z.coerce.number().int().min(1),
  title: z.string().trim().min(2, 'Day title is required.'),
  description: z.string().trim().min(4, 'Day description is required.'),
});

export const tourPackageSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(140),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, and hyphens only.'),
  destination: z.string().trim().min(2, 'Destination is required.').max(100),
  region: z.string().trim().min(2, 'Region is required.').max(60),
  category: z.string().trim().min(2, 'Category is required.').max(80),
  duration_days: z.coerce.number().int().min(1, 'At least 1 day.').max(60),
  duration_nights: z.coerce.number().int().min(0).max(60),
  duration_label: z.string().trim().min(3, 'Duration label is required.'),
  price: z.coerce.number().min(0, 'Price cannot be negative.'),
  currency: z.string().trim().default('INR'),
  short_description: z.string().trim().min(10, 'Short description should be at least 10 characters.').max(300),
  description: z.string().trim().min(20, 'Full description should be at least 20 characters.'),
  cover_image_url: z.string().trim().url('Cover image URL must be valid.'),
  best_season: z.string().trim().optional(),
  pace: z.string().trim().optional(),
  pickup_point: z.string().trim().optional(),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
});

export const galleryCategorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required.').max(80),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must contain lowercase letters, numbers, and hyphens.'),
  description: z.string().trim().max(240).optional(),
  sort_order: z.coerce.number().int().min(0).default(0),
});

export const galleryImageSchema = z.object({
  category_id: z.string().uuid('Please choose a gallery category.'),
  title: z.string().trim().min(2, 'Image title is required.').max(120),
  caption: z.string().trim().max(260).optional(),
  alt_text: z.string().trim().min(3, 'Alt text is required for accessibility.').max(180),
  image_url: z.string().trim().url('A valid image URL or uploaded image is required.'),
  is_published: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).default(0),
});

export const websiteSettingsSchema = z.object({
  business_name: z.string().trim().min(2, 'Business name is required.').max(120),
  tagline: z.string().trim().max(180).optional(),
  logo_url: z.string().trim().optional(),
  phone: z.string().trim().min(6, 'Phone number is required.').max(30),
  whatsapp_number: z.string().trim().min(8, 'WhatsApp number (with country code) is required.').max(20),
  email: z.string().trim().email('Enter a valid contact email.'),
  address: z.string().trim().min(5, 'Address is required.').max(300),
  google_maps_embed_url: z.string().trim().optional(),
  instagram: z.string().trim().optional(),
  facebook: z.string().trim().optional(),
  youtube: z.string().trim().optional(),
  hero_title: z.string().trim().min(5, 'Homepage headline is required.').max(180),
  hero_subtitle: z.string().trim().min(10, 'Supporting text is required.').max(400),
  hero_image_url: z.string().trim().url('Hero image URL must be a valid URL.'),
  about_story: z.string().trim().min(10, 'Agency story is required.'),
  about_mission: z.string().trim().min(10, 'Mission statement is required.'),
  about_vision: z.string().trim().min(10, 'Vision statement is required.'),
  show_destinations: z.boolean().default(true),
  show_packages: z.boolean().default(true),
  show_experiences: z.boolean().default(true),
  show_testimonials: z.boolean().default(true),
});
