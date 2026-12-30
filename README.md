# Bechedaw.com

Frontend web application for **Bechedaw.com**, a Bangladeshi community buy-and-sell marketplace for pre-loved products with verified sellers, admin moderation, secure Stripe Checkout payments, and an AI shopping assistant.

- **Live Website:** https://bechedaw-com-client.vercel.app
- **Backend API:** https://bechedaw-com-server.onrender.com
- **Client Repository:** https://github.com/Sabiha74/bechedaw.com-client
- **Server Repository:** https://github.com/Sabiha74/bechedaw.com-server

## Overview

Bechedaw.com connects buyers, sellers, and administrators in a moderated secondhand marketplace built with Next.js (App Router, TypeScript) and backed by an Express + MongoDB + Better Auth API. Buyers browse only admin-approved listings, pay securely through Stripe Checkout with server-side verification, track orders, and review delivered purchases. Sellers apply or register for approval before creating listings, and admins moderate users, sellers, listings, categories, orders, transactions, and reviews.

## Key Features

- **Authentication & Sessions:** Email/password sign-up and sign-in, optional Google OAuth, JWT + credentialed cross-site session handling via Better Auth, and role-based route protection (`user`, `seller`, `admin`).
- **Marketplace & Discovery:** Homepage with featured listings and popular categories; `/browse` with URL-synced server-side search, category, condition, location, price range, sorting, and pagination; `/listings/[id]` detail pages with multi-image gallery, seller info, wishlist toggle, and seller reviews; `/categories`, `/about`, `/contact`, `/terms`, and `/become-seller`.
- **Buyer Dashboard (`/dashboard/user`):** Overview stats, order history and status timeline (`pending` → `confirmed` → `shipped` → `delivered`), order cancellation, mark-delivered action, printable receipts, post-delivery seller reviews, wishlist management, seller application flow, notifications, and profile settings.
- **Seller Dashboard (`/dashboard/seller`):** Application status banner for pending/rejected sellers, analytics overview, listing CRUD (create/edit/delete, ImgBB image upload or URL, submitted as `pending` for admin approval), sales management with mark-shipped action, purchases, notifications, and profile settings.
- **Admin Dashboard (`/dashboard/admin`):** Aggregation analytics and charts, user management (search, promote to seller, ban/unban), seller management (approve/reject seller applications and pending seller accounts, suspend/unsuspend), listing moderation (approve, reject, feature/unfeature, delete), category CRUD, orders, transactions, and review moderation.
- **Stripe Payments:** Checkout flow initiated from listing pages with server-derived BDT pricing and server-side verification on `/payment-success` (no webhooks), plus session-preserving retry on `/payment-cancel`.
- **AI Assistant:** Floating "Bechedaw Assistant" chat widget powered by the backend Gemini endpoint with intent-aware answers for seller onboarding, payments, order tracking, and real approved product searches.

## Technology Stack

- **Framework:** Next.js 16 (App Router, React 19, TypeScript, React Compiler)
- **Styling & UI:** Tailwind CSS 4, shadcn / Base UI (`@base-ui/react`), Lucide icons, Framer Motion, Sonner toasts
- **Auth Client:** Better Auth (`better-auth/react` + `jwtClient` plugin)
- **Tooling:** ESLint 9 (`eslint-config-next`), Turbopack

## Getting Started (Local Development)

### Prerequisites

- Node.js 20+ and npm
- Running Bechedaw.com backend server (default: `http://localhost:5000`)

### Installation

```bash
git clone https://github.com/Sabiha74/bechedaw.com-client.git
cd bechedaw.com-client
npm install
```

### Environment Variables

Create a `.env.local` file in the project root (copy from `.env.example`) and never commit it:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the Bechedaw.com Express/Better Auth backend (`https://bechedaw-com-server.onrender.com` in production). |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (client-safe; never put the secret key here). |

### Run Locally

```bash
npm run dev
```

Open `http://localhost:3000`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server. |
| `npm run build` | Create an optimized production build. |
| `npm start` | Start the production server. |
| `npm run lint` | Run ESLint checks. |

## Project Structure

```text
app/          # Next.js App Router pages (public, auth, payment, dashboards)
components/   # Reusable UI, site shell, auth guards, dashboards, AI assistant
lib/          # API fetch helper, Better Auth client, session hook, utilities
public/       # Static assets
```
