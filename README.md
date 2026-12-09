# Tour & Travel Business Website + Admin Dashboard

A production-oriented boutique tour & travel agency website paired with a secure Supabase-backed Admin Dashboard, built with React, Vite, Tailwind CSS, React Router, Recharts, React Hook Form, Zod, and Supabase.

## Key Capabilities

### Public Website
- **Home (`/`)**: Full-width travel hero, search bar, featured destinations, database-driven popular packages, why choose us, signature experiences, labelled demo testimonials, WhatsApp CTAs, and booking call-to-action.
- **About (`/about`)**: Dynamic agency story, mission, vision, values, and why-choose-us blocks editable from the Admin Dashboard.
- **Destinations (`/destinations`)**: Searchable and filterable destination cards linking directly to packages.
- **Tour Packages (`/packages`) & Details (`/packages/:slug`)**: Live Supabase catalogue (up to 50 packages) with search, category, duration, price sorting, day-by-day itinerary, inclusions/exclusions, view tracking, and pre-linked enquiry form.
- **Categorised Photo Gallery (`/gallery`)**: Database + Supabase Storage gallery with category filters and lightbox preview.
- **Travel Stories (`/stories`), Testimonials (`/testimonials`), FAQ (`/faq`)**: Clean editorial guides, clearly labelled placeholder testimonials, and expandable FAQs.
- **Contact & Booking Enquiry (`/contact`)**: Editable phone, email, address, WhatsApp links, Google Maps embed, and validated booking enquiry form saved to Supabase.
- **Traveller Accounts (`/customer/*`)**: Separate customer sign-up/sign-in sessions, email confirmation and password reset, editable profile, and RLS-protected own-enquiry dashboard. Guest enquiries remain supported.

### Admin Dashboard (`/admin/login` & `/admin/*`)
- **Secure Authentication**: Email/password sign-in via Supabase Auth (`public.admin_users` allowlist). Public sign-up is disabled; unauthorized accounts are blocked with an explicit Unauthorized Access view.
- **Overview (`/admin`)**: Real database counts, Recharts enquiry charts, recent requests, and popular packages.
- **Package Management (`/admin/packages`)**: Full CRUD with image uploads, day-by-day itinerary builder, publish/draft toggle, and UI + PostgreSQL trigger enforcement of the **50-package limit**.
- **Enquiry Management (`/admin/enquiries`)**: Searchable/filterable leads table, status workflow (`Pending`, `Contacted`, `In Progress`, `Confirmed`, `Cancelled`, `Closed`), internal notes, click-to-call, and WhatsApp follow-up.
- **Gallery Management (`/admin/gallery`)**: Category CRUD, Supabase Storage image uploads, captions, alt text, sort order, and publish toggle.
- **Content & Settings (`/admin/settings`)**: Update agency name, tagline, logo, contact details, WhatsApp number, social links, homepage hero, about copy, and section toggles.
- **Analytics (`/admin/analytics`)**: Database-backed package views & enquiry performance plus optional Google Analytics 4 (`VITE_GA_MEASUREMENT_ID`).
- Customer authentication uses separate Supabase client storage from the admin portal. “Keep me signed in” uses persistent browser storage; clearing it uses session-only storage. Customer registrations never write to `public.admin_users`.

---

## Folder Structure

```
├── public/
│   ├── robots.txt
│   └── sitemap.xml
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql
│       ├── 002_rls_and_storage.sql
│       ├── 003_seed_demo_data.sql
│       ├── 004_media_paths_and_package_limit.sql
│       └── 005_customer_auth_and_enquiries.sql
├── src/
│   ├── components/
│   │   ├── admin/          # AdminLayout, AdminProtectedRoute, PackageFormModal
│   │   ├── customer/       # Customer session guard, auth layout, password field
│   │   ├── common/         # SEO, SafeImage, ConfirmDialog, PackageCard, WhatsAppButton
│   │   ├── forms/          # EnquiryForm
│   │   └── layout/         # Navbar, Footer, PublicLayout
│   ├── config/             # Centralized replaceable demo content
│   ├── context/            # Separate admin/customer auth, SettingsContext, ToastContext
│   ├── lib/                # supabase.js, analytics.js
│   ├── pages/
│   │   ├── admin/          # AdminLogin, Dashboard, Packages, Enquiries, Gallery, Settings, Analytics
│   │   ├── customer/       # Customer login, registration, password reset, dashboard
│   │   └── public/         # Home, About, Destinations, Packages, PackageDetails, Gallery, Stories, Testimonials, Faq, Contact
│   ├── services/           # Supabase queries, mutations & Storage uploads
│   ├── utils/              # Price/date/phone/WhatsApp formatters
│   └── validations/        # Zod schemas
├── .env.example
└── vercel.json
```

---

## 1. Environment Setup

Copy `.env.example` to `.env` (never commit `.env`):

```powershell
Copy-Item .env.example .env
```

Configure the variables:

- `VITE_SUPABASE_URL`: Your Supabase project URL (`https://<project-ref>.supabase.co`)
- `VITE_SUPABASE_PUBLISHABLE_KEY`: Your Supabase **publishable** (`sb_publishable_...` or anon) key from **Project Settings -> API**. **Never** place the `service_role` or secret key in frontend environment variables.
- `VITE_GA_MEASUREMENT_ID` *(optional)*: Your GA4 Measurement ID (e.g., `G-XXXXXXXXXX`). When omitted, the Admin Analytics screen clearly indicates that external visitor analytics is not connected.

---

## 2. Supabase Database, Storage & RLS Setup

1. Create a new project in [Supabase](https://supabase.com/).
2. Open **SQL Editor** in the Supabase Dashboard and execute the migration files **in exact order**:
   1. `supabase/migrations/001_initial_schema.sql` — Creates all tables (`admin_users`, `website_settings`, `tour_packages`, `enquiries`, `gallery_categories`, `gallery_images`, `package_views`), indexes, `updated_at` triggers, and the 50-package insert guard trigger.
   2. `supabase/migrations/002_rls_and_storage.sql` — Creates `public.is_admin()`, enables strict Row Level Security on every table, creates storage buckets (`package-images`, `gallery-images`, `site-assets`), and configures storage access policies.
   3. `supabase/migrations/003_seed_demo_data.sql` *(optional demo data only)* — Inserts replaceable sample packages and gallery content. Do not run this seed on a live site when its packages or inventory counts would be mistaken for real business data. The Admin Dashboard can create your real content instead.
   4. `supabase/migrations/004_media_paths_and_package_limit.sql` — Tracks uploaded package media paths and enforces the 50-package limit safely under concurrent inserts.
   5. `supabase/migrations/005_customer_auth_and_enquiries.sql` — Creates customer profiles with owner-only policies, associates enquiries with their signed-in customer, and adds customer-safe status values. Existing guest enquiries are preserved.

### Security Model Overview
- Public visitors (`anon`) can read only published `tour_packages`, published `gallery_images`, `gallery_categories`, and `website_settings`.
- Anonymous visitors can submit (`INSERT`) new `enquiries` with status `'Pending'` and record `package_views`, but cannot read, update, or delete enquiries. Authenticated customers can read only their own enquiries; only admins can manage all enquiries and statuses.
- Only users present in `public.admin_users` with `is_active = true` pass `public.is_admin()` to manage packages, gallery, settings, and enquiries.
- Customers can read and update only their own `customer_profiles` record and can read only enquiries whose `customer_id` matches their authenticated user ID. Customers cannot change enquiry status or access admin records.
- Guest enquiry inserts remain permitted with a null `customer_id`; signed-in customer enquiries are attached to `auth.uid()`.

---

## 3. Creating the First Admin User Securely

The customer registration page uses Supabase Auth sign-up. Keep email sign-up enabled if customers should register; enabling it does **not** grant admin access. The admin portal has no public registration flow and continues to require an active row in `public.admin_users`.

To provision your first administrator:

1. In **Supabase Dashboard -> Authentication -> Users**, click **Add user -> Create new user**.
2. Enter the admin's email and a strong password, and confirm the user.
3. Copy the newly created user's **UUID** (`id` column in `auth.users`).
4. Run this SQL in **Supabase SQL Editor** (replacing the UUID, email, and name):

```sql
INSERT INTO public.admin_users (user_id, email, full_name, is_active)
VALUES (
  'PASTE-AUTH-USER-UUID-HERE',
  'admin@youragency.com',
  'Agency Owner',
  true
);
```

5. Sign in at `/admin/login`.

### Customer Account Email Redirects

In **Supabase Dashboard -> Authentication -> URL Configuration**, set the production Site URL and add these Redirect URLs:

- `https://<your-domain>/customer/login`
- `https://<your-domain>/customer/reset-password`
- `http://localhost:5173/customer/login` and `http://localhost:5173/customer/reset-password` for local development.

Add the same callback paths for any other local preview port you use. Email confirmation and password recovery cannot complete unless Supabase allows the redirect URLs. Keep email confirmation enabled for production accounts.

---

## 4. Local Development

```bash
npm install
npm run dev
```

Build and preview production bundle:

```bash
npm run build
npm run preview
```

---

## 5. Vercel Deployment

1. Push your repository to GitHub/GitLab/Bitbucket (verify `.env` is excluded by `.gitignore`).
2. Import the project in [Vercel](https://vercel.com/).
3. Framework preset: **Vite** (`npm run build`, output directory `dist`).
4. `vercel.json` is included so client-side routes (`/packages/...`, `/admin/...`) rewrite cleanly to `/index.html`.
5. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and optionally `VITE_GA_MEASUREMENT_ID` under **Project Settings -> Environment Variables**.
6. Deploy, and add your Vercel production domain to **Supabase -> Authentication -> URL Configuration (Site URL / Redirect URLs)**.

---

## 6. Commercial Scope Notes

- Booking requests submitted through the website are **enquiries**, not confirmed reservations.
- Out-of-scope features (payment gateways, live hotel/flight supplier APIs, automated ticketing, paid SMS/WhatsApp Business APIs, multi-staff role permissions) are intentionally excluded.
- Domain, hosting, third-party subscriptions, and licensed photography are separate commercial items.
