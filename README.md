# `balzz.dev` — Full-Stack Portfolio & AI-Assisted CMS Monolith

Full-stack portfolio and CMS engineered with **Next.js (App Router, TypeScript)**, **Prisma ORM v7** (Supabase PostgreSQL via Transaction Pooler + Direct Connection), **Upstash Redis**, **NextAuth v5**, **Cloudflare R2** pre-signed uploads, and **Google GenAI (`@google/genai`)**, sliced to match [design/iqbal-portfolio.figcraft](design/iqbal-portfolio.figcraft).

## Architecture Overview

- **Public Portfolio (`/`, `/projects/[slug]`)**: Dark Liquid-Glass UI (`#0B0E14`, `#131722`, `#38BDF8`, `#34D399`, `#FB7185`) dynamically hydrated via Upstash Redis cache-aside (`pf:v1:home`, `pf:v1:project:{slug}`) with fail-open fallback.
- **Database Split (`prisma.config.ts` & `src/lib/prisma.ts`)**:
  - `DATABASE_URL` (`:6543?pgbouncer=true`) used at runtime via `@prisma/adapter-pg`.
  - `DIRECT_URL` (`:5432`) used by Prisma CLI (`migrate dev/deploy`, `db push`).
- **Authentication**: NextAuth v5 (`src/auth.config.ts`, `src/auth.ts`, `src/proxy.ts`) using `Credentials` + `bcryptjs` against `AdminUser`, JWT sessions, and Upstash Redis rate limiting (`5 attempts / 15m`).
- **Cloudflare R2 Pre-Signed Uploads**:
  1. `POST /api/admin/uploads/presign` issues a 60s `PutObjectCommand` URL locked by `ContentType` & `ContentLength` (SVG uploads banned).
  2. Browser uploads directly to Cloudflare R2 (`PUT`).
  3. `POST /api/admin/uploads/confirm` verifies `HeadObject` metadata + binary magic bytes (`%PDF-`, PNG, JPEG, WebP, AVIF); spoofed files are purged immediately.
- **Gemini AI Copilot (`/api/admin/ai/[action]`)**: Structured JSON generation for Project Cards, Case Study Architecture Flows, Bio/Hero Polish, SEO Meta, LinkedIn Launch Posts, and Inquiry Replies.
- **LinkedIn URL Shortcuts (`src/lib/linkedin.ts`)**: Zero-OAuth deep links for sharing posts (`?shareActive=true&mini=true&text=...`), adding profile projects (`/in/me/edit/forms/project/new/` + one-click copy pack), and adding certifications (`startTask=CERTIFICATION_NAME&...`).

## Setup & Commands

1. Copy `.env.example` to `.env` and fill in Supabase (`DATABASE_URL`, `DIRECT_URL`), Upstash Redis, NextAuth (`AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_INITIAL_PASSWORD`), Cloudflare R2, and `GEMINI_API_KEY`.
2. Configure Cloudflare R2 Bucket CORS to allow `PUT`, `GET`, `HEAD` from your origin with headers `Content-Type`, `Content-Length`.
3. Install, migrate, seed, and run:
   ```bash
   npm install
   npx prisma migrate deploy
   npm run db:seed
   npm run dev
   ```
4. Verification scripts:
   ```bash
   npm test
   npm run typecheck
   npm run lint
   npm run build
   ```
