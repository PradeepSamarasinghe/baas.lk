<div align="center">

# 👷 Baas.lk — Verified Labor Marketplace

A premium, full-stack digital marketplace connecting homeowners and construction SMEs in Sri Lanka with trusted, verified skilled workers (Baas) — featuring multi-level verification, milestone-based job management, and role-aware workflows.

[![Next.js](https://img.shields.io/badge/Next.js-15.0-black?logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white)](https://prisma.io)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-4.0-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Auth.js](https://img.shields.io/badge/Auth.js-v5-FF4444?logo=nextdotjs&logoColor=white)](https://authjs.dev)

</div>

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🔐 **Worker Verification** | Workers can submit identity documents for manual review |
| 🛡️ **Milestone Management** | Track work submissions and customer approvals by milestone |
| 👥 **Dual-Role Ecosystem** | Specialized onboarding and dashboards for both **Customers** and **Workers** |
| 📱 **Phone OTP Auth** | Secure, passwordless authentication tailored for the local Sri Lankan market |
| 💎 **Premium UI/UX** | High-fidelity, minimalist design with smooth animations and glassmorphism |
| 📊 **Professional Discovery** | Worker profiles with ratings, reviews, and job history |
| ⚡ **Milestone Tracking** | Customers and workers can track work submissions and approvals |

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript |
| **Styling & UI** | Tailwind CSS v4, Radix UI Primitives, Lucide Icons |
| **Backend & ORM** | Next.js Server Components / Actions, Prisma ORM |
| **Authentication** | Auth.js v5 (formerly NextAuth), SMS OTP Integration |
| **Database** | PostgreSQL |
| **Animations** | Framer Motion |

---

## 📁 Project Structure

```text
baas.lk/
├── prisma/                 # Database schema and migrations
├── public/                 # Static assets (logos, images)
├── src/
│   ├── app/                # Next.js App Router (Pages, Layouts, API)
│   │   ├── (dashboard)/   # Role-based dashboard routes
│   │   ├── onboarding/     # Multi-step registration flow
│   │   └── api/            # Serverless API endpoints
│   ├── components/         # Reusable Component Architecture
│   │   ├── ui/             # Radix-based design system primitives
│   │   └── landing/        # High-fidelity landing page sections
│   ├── hooks/              # Custom React hooks (useAuth, useInView)
│   ├── lib/                # Core business logic & SDK initializations
│   │   ├── db.ts           # Prisma client singleton
│   │   └── twilio-verify.ts # Twilio Verify API integration
│   ├── assets/             # Project-specific static resources
│   └── auth.ts             # Auth.js configuration & provider logic
├── tailwind.config.ts      # (Optional) Legacy TW config
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 20.x
- **PostgreSQL** (Local or Managed instance)
- **npm** ≥ 10.x

### Installation

```bash
# Clone the repository
git clone https://github.com/PradeepSamarasinghe/baas.lk.git

# Navigate to the project
cd baas.lk

# Install dependencies
npm install
```

### Environment Configuration

Create a `.env` file in the root directory:

```env
DATABASE_URL="postgresql://...pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://...pooler.supabase.com:5432/postgres"
AUTH_SECRET="generate-a-long-random-secret"
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="server-only-service-role-key"
TWILIO_ACCOUNT_SID="your-account-sid"
TWILIO_AUTH_TOKEN="your-auth-token"
TWILIO_VERIFY_SERVICE_SID="your-verify-service-sid"
```

Never expose `SUPABASE_SERVICE_ROLE_KEY`, `TWILIO_AUTH_TOKEN`, or `AUTH_SECRET` as `NEXT_PUBLIC_*` variables or commit them to Git. `DATABASE_URL` is the pooled runtime connection; `DIRECT_URL` is for Prisma migrations.

### Database Initialization

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev
```

For production, set `DATABASE_URL` and `DIRECT_URL` in the deployment environment, then apply committed migrations before deploying code that depends on them:

```bash
npm run prisma:migrate:deploy
```

On a new empty database, this creates the schema, adds worker-document and OTP rate-limit tables, and seeds initial trades and districts.
For a database that already contains BAAS.LK tables or data, do not run this blindly: back it up and verify its schema and migration history first. Mark the initial migration as applied only if the existing schema matches that baseline. For each later migration, mark it applied only if its changes already exist; otherwise apply it normally.

### Local OTP Testing

To test sign-in without sending SMS, set `DEV_OTP_PHONE` to one valid Sri Lankan mobile number and `DEV_OTP_CODE` to a six-digit code in your local `.env.local`, then run `npm run dev`. Only that number accepts the configured code, and this bypass is enabled only when `NODE_ENV` is `development`; other numbers still use Twilio. Do not set these variables in production or commit `.env.local`.

### Production Service Setup

- Create a private `kyc-documents` Supabase Storage bucket. Identity-document uploads are sent through the server and reviewed using short-lived signed links.
- Create public-read `profiles` and `job-media` buckets. Files in these buckets are visible to anyone with their URL. Uploads go through authenticated server routes; do not allow anonymous client uploads.
- Create a Twilio Verify service and configure destination/verification rate limits before enabling public sign-in.
- Payments are not enabled in this launch; do not present milestone approval as payment or escrow.

### Deploy to Vercel

1. Create a **new Supabase project for production**. Use its PostgreSQL connection pooler URL for `DATABASE_URL` and its direct or session-pooler connection URL for `DIRECT_URL`.
2. Create the Storage buckets described above. Keep `kyc-documents` private.
3. Create a Twilio Verify service and confirm SMS delivery to Sri Lankan numbers is enabled.
4. Import this GitHub repository into Vercel. Add the required environment variables for **Production**; use separate database and Twilio credentials for Preview deployments.
5. Link the local repository to the Vercel project and apply migrations to the new empty production database:

   ```bash
   npx vercel login
   npx vercel link
   npx vercel env run -e production -- npm run prisma:migrate:deploy
   ```

6. Deploy from the configured production branch. Use `npm run build` as the build command and verify the deployment logs.
7. Test real phone sign-in, customer/worker setup, private document review, job posting, quotes, and milestone approvals. Payments are not collected in this launch.
8. Sign in once with the account that will be the first admin. In Supabase SQL Editor, update only that user's `User.role` to `ADMIN`; do not add a public admin-registration flow. Sign out and back in to refresh the session role.
9. Add the purchased `.lk` domain under **Vercel → Project Settings → Domains**, apply the DNS records Vercel shows at the registrar, and wait for verification and HTTPS.

Do not run the initial migration against an existing populated database without a backup and verified Prisma migration baseline.

### Run Locally

```bash
# Start the development server
npm run dev
```

The app will be available at `http://localhost:3000`

---

## 📬 Contact

| | |
|---|---|
| 📧 **Email** | [samarasinghepradeep242@gmail.com](mailto:samarasinghepradeep242@gmail.com) |
| 💼 **LinkedIn** | [linkedin.com/in/pradeep-samarasinghe](https://www.linkedin.com/in/pradeep-samarasinghe) |
| 🐙 **GitHub** | [github.com/PradeepSamarasinghe](https://github.com/PradeepSamarasinghe) |
| 📱 **Phone** | +94 77 568 9783 |

---

## 📄 License

This project is proprietary and confidential. © 2026 Baas.lk. All rights reserved.

---

<div align="center">

**Designed & Developed by Pradeep Samarasinghe** ✨

</div>
