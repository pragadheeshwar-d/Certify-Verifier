# TechXmas 2026 — Certificate Verification Portal

Standalone digital credential verification portal for **GDG on Campus · Karpagam College of Engineering**.

## Features

- Material Design 3–inspired interface with Google four-color branding and subtle TechXmas 2026 footer accents
- Supports all QR deep links (`/verify?=CODE`, `/verify?code=CODE`, `/verify?credentialId=CODE`, `/verify?id=CODE`, `/verify/:code`)
- Live backend verification (`/api/certificates/verify`) with automatic fallback to `public/certificates-verify.json`
- Dedicated views for Verified, Revoked, Not Found, Invalid Format, Verification in Progress, and Service Unavailable states
- Vercel-ready SPA configuration (`vercel.json`)

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```
