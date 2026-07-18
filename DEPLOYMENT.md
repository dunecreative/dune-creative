# Dune Creative — Production Deployment Guide

> **Stack**: Next.js 16 · Supabase (PostgreSQL) · Cloudinary · Resend · Vercel

---

## Prerequisites

| Tool | Minimum version |
|------|----------------|
| Node.js | 20 LTS |
| npm | 10+ |
| Git | any recent |
| Vercel CLI (optional) | `npm i -g vercel` |

You will also need accounts on:
- [Vercel](https://vercel.com) (free Hobby plan works)
- [Supabase](https://supabase.com) (free plan works)
- [Cloudinary](https://cloudinary.com) (free plan works)
- [Resend](https://resend.com) (optional — free plan for email)

---

## 1  Push the Code to GitHub

```bash
# Inside the project root
git add .
git commit -m "chore: prepare for production deployment"
git remote add origin https://github.com/YOUR_USERNAME/dune-creative.git
git push -u origin main
```

> Make sure `.env` is listed in `.gitignore` (it is by default — **never commit secrets**).

---

## 2  Connect the GitHub Repo to Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and click **Import Git Repository**.
2. Authorise Vercel to access GitHub if prompted.
3. Select the `dune-creative` repository.
4. Leave the **Framework Preset** as **Next.js** (auto-detected).
5. Leave **Root Directory** blank (project root).
6. **Do not click Deploy yet** — add environment variables first (next step).

---

## 3  Set Environment Variables in the Vercel Dashboard

In the *Configure Project* screen, expand **Environment Variables** and add each of the following.  
Copy the values from your local `.env` file.

| Variable | Where to find / how to generate |
|---|---|
| `DATABASE_URL` | Supabase → Settings → Database → **Transaction mode** (port `6543`) |
| `DIRECT_URL` | Supabase → Settings → Database → **Session mode** (port `5432`) |
| `NEXTAUTH_SECRET` | Run `openssl rand -base64 32` in a terminal |
| `NEXTAUTH_URL` | Your production URL, e.g. `https://dunecreative.com` |
| `JWT_SECRET` | Run `openssl rand -base64 32` (can differ from `NEXTAUTH_SECRET`) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary dashboard → top-left cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary → Settings → Access Keys |
| `CLOUDINARY_API_SECRET` | Cloudinary → Settings → Access Keys |
| `RESEND_API_KEY` | Resend → API Keys → Create API Key (optional) |
| `ADMIN_EMAIL` | The inbox that receives contact-form submissions |
| `FROM_EMAIL` | A verified sender in Resend, e.g. `noreply@dunecreative.com` |

> **Tip**: Set environment to **Production**, **Preview**, and **Development** for the database/auth  
> variables so all branch previews also work.

After adding all variables, click **Deploy**.

---

## 4  Connect Supabase (database)

### 4a  Create / verify the Supabase project

1. In [supabase.com](https://supabase.com), open your project.
2. Go to **Settings → Database → Connection string**.
3. Copy:
   - **Transaction mode** (port 6543) → `DATABASE_URL` in Vercel
   - **Session mode** (port 5432) → `DIRECT_URL` in Vercel

### 4b  Run the first production migration

Prisma migrations must be applied against the **direct / session-mode URL** because the  
transaction pooler does not support DDL statements.

```bash
# 1. Set the DIRECT_URL temporarily in your local shell:
#    Windows PowerShell:
$env:DIRECT_URL="postgresql://postgres.[ref]:[pass]@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres"

# 2. Run migrate deploy (applies all pending migrations, never creates new ones):
npx prisma migrate deploy

# 3. (First time only) Seed the admin account:
npm run create-admin

# 4. (Optional) Seed portfolio categories:
npm run seed-categories
```

> `prisma migrate deploy` reads `DIRECT_URL` from the environment.  
> It is safe to run repeatedly — it skips already-applied migrations.

### 4c  Enable Row-Level Security (recommended)

In the Supabase SQL editor, enable RLS on sensitive tables:

```sql
ALTER TABLE "User"    ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Gallery" ENABLE ROW LEVEL SECURITY;
```

The app uses its own auth layer (NextAuth + JWT), so no Supabase policies are strictly  
required, but enabling RLS prevents accidental direct DB access.

---

## 5  Verify the Deployment

After the Vercel build completes:

1. Open the Vercel-assigned `.vercel.app` URL.
2. Visit `/api/health` — you should see `{ "status": "ok", ... }`.
3. Visit the home page — public pages should load with real content.
4. Visit `/admin` and log in with your production admin account.
5. Create a test gallery, upload a photo, access it via its gallery code, and confirm  
   the download flow works end-to-end.

---

## 6  Connect a Custom Domain

1. In the Vercel dashboard, open your project → **Settings → Domains**.
2. Click **Add Domain** and enter `dunecreative.com` (and `www.dunecreative.com`).
3. Vercel shows DNS records to add. In your domain registrar's DNS panel, add:

   | Type | Name | Value |
   |------|------|-------|
   | `A` | `@` | `76.76.21.21` |
   | `CNAME` | `www` | `cname.vercel-dns.com` |

4. Wait for DNS propagation (up to 48 hours, usually minutes).
5. Vercel auto-provisions an SSL certificate via Let's Encrypt.
6. Update `NEXTAUTH_URL` in Vercel env vars to `https://dunecreative.com`.
7. Trigger a new deployment (push a commit, or click **Redeploy** in Vercel).

---

## 7  Cloudinary Configuration

1. Log into [cloudinary.com](https://cloudinary.com).
2. Go to **Settings → Upload → Upload presets** — no unsigned preset is required  
   (uploads are server-side via the Cloudinary SDK).
3. Confirm `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`  
   match what is set in Vercel.
4. (Recommended) Enable **Auto backup** under Settings → Security.

---

## 8  Email via Resend (optional)

1. Create a free account at [resend.com](https://resend.com).
2. Add and verify your sending domain (`dunecreative.com`) under **Domains**.
3. Create an API key under **API Keys** → paste it as `RESEND_API_KEY` in Vercel.
4. Set `FROM_EMAIL` to a verified address, e.g. `noreply@dunecreative.com`.
5. Set `ADMIN_EMAIL` to the inbox that should receive contact-form submissions.

> If `RESEND_API_KEY` is not set, the app falls back to logging emails to stdout  
> — the contact form still works, but no actual email is sent.

---

## 9  Post-Deployment Checklist

- [ ] `npm run build` completes with zero errors locally
- [ ] Vercel build succeeds (green checkmark in dashboard)
- [ ] Home page, About, Services, Portfolios, Contact load correctly
- [ ] `/sitemap.xml` returns valid XML with no private gallery URLs
- [ ] `/robots.txt` disallows `/admin/`, `/gallery/`, and `/gallery-access/`
- [ ] Admin login works at `/admin`
- [ ] Create a test gallery → confirm client login → view photos → download
- [ ] Contact form submits and you receive the notification email
- [ ] Custom domain resolves with a valid HTTPS certificate

---

## Environment Variable Reference

See [`.env.example`](.env.example) for the full annotated list with instructions on  
how to generate each secret.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|-------------|-----|
| `PrismaClientInitializationError` on Vercel | Wrong `DATABASE_URL` (wrong port or missing `?pgbouncer=true`) | Use Transaction mode URL (port 6543) |
| `DIRECT_URL` migration fails | Using Transaction pooler for migrations | Use Session mode URL (port 5432) |
| Images not loading | `CLOUDINARY_CLOUD_NAME` wrong | Check Vercel env vars vs Cloudinary dashboard |
| NextAuth sign-in redirect loop | `NEXTAUTH_URL` does not match the domain | Update and redeploy |
| Contact form sends no email | `RESEND_API_KEY` not set or domain unverified | Add key + verify domain in Resend |
| 500 on `/sitemap.xml` | DB unreachable at build time | Check `DATABASE_URL`; sitemap has a fallback that skips categories |
