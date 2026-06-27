# Password & JWT Tools — Design Spec

## Overview
Single-page Next.js app with two tools: a configurable password generator and a JWT token generator. Uses shadcn Card layout, Tailwind CSS v4, SweetAlert2 for copy notifications, and a server-side API for JWT signing.

## Page Layout
- `min-h-screen`, flex column, centered
- Header: "Şifre & JWT Araçları"
- Grid: `grid-cols-1 md:grid-cols-2 gap-6`
  - Left: Password Generator Card
  - Right: JWT Generator Card

## Password Generator Card
- **Length**: `<input type="range">` (min 4, max 64), numeric display beside it
- **4 toggles** (shadcn checkbox or toggle):
  - Uppercase (A-Z)
  - Lowercase (a-z)
  - Digits (0-9)
  - Special chars (!@#$%^&*()_+-=[]{}|;:,.<>?)
- At least one toggle must be active; Generate button disabled otherwise
- **"Şifre Üret" button**: picks random chars from active sets, displays result in a read-only input
- **Copy button**: copies to clipboard, shows SweetAlert2 success toast
- **Strength indicator**: weak/medium/strong based on length and active sets

## JWT Generator Card
- Info text: "Secret key `.env` dosyasından alınır"
- **Payload textarea**: monospace font, JSON input, placeholder example
- **"JWT Üret" button**: POST to `/api/jwt` with payload body
- **API Route** (`app/api/jwt/route.ts`): reads `JWT_SECRET` from `process.env`, signs with `jsonwebtoken`, returns `{ token }`
- **Display**: generated JWT in a read-only input
- **Copy button**: SweetAlert2 toast
- **Error handling**: invalid JSON → SweetAlert2 error; server error → SweetAlert2 error

## Files to Create/Modify

| File | Action | Purpose |
|------|--------|---------|
| `.env` | Create | Store `JWT_SECRET` |
| `.env.local` | Create (gitignored) | Runtime env |
| `components/password-generator.tsx` | Create | Client component |
| `components/jwt-generator.tsx` | Create | Client component |
| `app/api/jwt/route.ts` | Create | POST handler for JWT signing |
| `app/page.tsx` | Modify | Replace default with the two-card layout |
| `app/layout.tsx` | Modify | Update title/metadata |

## Dependencies
- `jsonwebtoken` + `@types/jsonwebtoken` (install)

## Edge Cases
- All toggles off → button disabled
- Empty/invalid JSON payload → SweetAlert2 error
- Server missing `JWT_SECRET` → 500 error with explanation
- 0-length password (slider min 4 prevents this)
- Copy on unsupported browser → fallback message
