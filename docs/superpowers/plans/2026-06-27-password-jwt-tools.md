# Password & JWT Tools — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Single-page Next.js app with a configurable password generator and a server-signed JWT token generator.

**Architecture:** Two client components (`password-generator.tsx`, `jwt-generator.tsx`) rendered on the main page via a two-column shadcn Card layout. JWT signing happens server-side via `app/api/jwt/route.ts` POST endpoint using `jsonwebtoken` with secret from `.env`.

**Tech Stack:** Next.js 16.2.9, React 19.2.4, Tailwind CSS v4, shadcn (Radix Luma), SweetAlert2, jsonwebtoken, Lucide icons

## Global Constraints

- `"use client"` on all interactive components
- JWT secret must come from `process.env.JWT_SECRET`, never from client
- Copy operations always show SweetAlert2 success toast
- Password minimum length: 4, maximum: 64
- At least one character set toggle must be active to generate

---

### Task 1: Project Setup and Dependencies

**Files:**
- Modify: `.env` (create)
- Modify: `app/layout.tsx` (metadata)
- Install: `jsonwebtoken` and `@types/jsonwebtoken`

**Interfaces:**
- Consumes: nothing
- Produces: `JWT_SECRET` env var available server-side

- [ ] **Step 1: Install dependencies**

```bash
npm install jsonwebtoken
npm install -D @types/jsonwebtoken
```

- [ ] **Step 2: Create `.env` with JWT_SECRET entry**

Create `.env` in project root:

```
JWT_SECRET=your-secret-key-here
```

Also verify `.env.local` is in `.gitignore` (Next.js adds it by default).

- [ ] **Step 3: Update layout metadata**

Edit `app/layout.tsx`:

```tsx
export const metadata: Metadata = {
  title: "Şifre & JWT Araçları",
  description: "Password generator and JWT token creator",
};
```

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json .env app/layout.tsx
git commit -m "chore: add jsonwebtoken dep, env setup, layout metadata"
```

---

### Task 2: Password Generator Component

**Files:**
- Create: `components/password-generator.tsx`

**Interfaces:**
- Consumes: nothing (standalone client component)
- Produces: `<PasswordGenerator />` — exported default component

- [ ] **Step 1: Create the password generator component**

```tsx
"use client"

import { useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Copy, Key, RefreshCw } from "lucide-react"
import Swal from "sweetalert2"

const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
const LOWERCASE = "abcdefghijklmnopqrstuvwxyz"
const DIGITS = "0123456789"
const SPECIAL = "!@#$%^&*()_+-=[]{}|;:,.<>?"

const STRENGTH_LABELS = {
  0: "Çok Zayıf",
  1: "Zayıf",
  2: "Orta",
  3: "Güçlü",
  4: "Çok Güçlü",
} as const

function getStrength(length: number, sets: number): keyof typeof STRENGTH_LABELS {
  if (length < 6) return 0
  if (length < 8) return sets >= 2 ? 1 : 0
  if (length < 12) return sets >= 3 ? 3 : sets >= 2 ? 2 : 1
  return sets >= 3 ? 4 : 3
}

function generatePassword(length: number, useUpper: boolean, useLower: boolean, useDigits: boolean, useSpecial: boolean): string {
  let chars = ""
  if (useUpper) chars += UPPERCASE
  if (useLower) chars += LOWERCASE
  if (useDigits) chars += DIGITS
  if (useSpecial) chars += SPECIAL

  if (!chars) return ""

  const array = new Uint32Array(length)
  crypto.getRandomValues(array)
  return Array.from(array, (v) => chars[v % chars.length]).join("")
}

export default function PasswordGenerator() {
  const [length, setLength] = useState(16)
  const [useUpper, setUseUpper] = useState(true)
  const [useLower, setUseLower] = useState(true)
  const [useDigits, setUseDigits] = useState(true)
  const [useSpecial, setUseSpecial] = useState(false)
  const [password, setPassword] = useState("")

  const activeSets = [useUpper, useLower, useDigits, useSpecial].filter(Boolean).length
  const canGenerate = activeSets > 0

  const handleGenerate = useCallback(() => {
    const pwd = generatePassword(length, useUpper, useLower, useDigits, useSpecial)
    setPassword(pwd)
  }, [length, useUpper, useLower, useDigits, useSpecial])

  const handleCopy = useCallback(async () => {
    if (!password) return
    try {
      await navigator.clipboard.writeText(password)
      Swal.fire({ icon: "success", title: "Kopyalandı!", timer: 1500, showConfirmButton: false, toast: true, position: "top-end" })
    } catch {
      Swal.fire({ icon: "error", title: "Kopyalanamadı", text: "Manuel olarak kopyalayın." })
    }
  }, [password])

  const strength = getStrength(length, activeSets)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Key className="h-5 w-5" />
          Şifre Üretici
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Length slider */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Uzunluk: {length}</label>
          <input
            type="range"
            min={4}
            max={64}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full"
          />
        </div>

        {/* Toggles */}
        <div className="grid grid-cols-2 gap-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={useUpper} onChange={(e) => setUseUpper(e.target.checked)} className="accent-primary" />
            <span className="text-sm">A-Z</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={useLower} onChange={(e) => setUseLower(e.target.checked)} className="accent-primary" />
            <span className="text-sm">a-z</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={useDigits} onChange={(e) => setUseDigits(e.target.checked)} className="accent-primary" />
            <span className="text-sm">0-9</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={useSpecial} onChange={(e) => setUseSpecial(e.target.checked)} className="accent-primary" />
            <span className="text-sm">!@#$%</span>
          </label>
        </div>

        {/* Strength indicator */}
        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 rounded-full ${
              strength <= 1 ? "bg-red-500" : strength <= 2 ? "bg-yellow-500" : "bg-green-500"
            }`}
            style={{ width: `${((strength + 1) / 5) * 100}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground text-right">{STRENGTH_LABELS[strength]}</p>

        {/* Generate button */}
        <button
          onClick={handleGenerate}
          disabled={!canGenerate}
          className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground h-10 px-4 text-sm font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          Şifre Üret
        </button>

        {/* Result */}
        {password && (
          <div className="flex gap-2">
            <input
              readOnly
              value={password}
              className="flex-1 h-10 rounded-md border border-input bg-transparent px-3 py-1 text-sm font-mono"
            />
            <button
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-input h-10 px-3 hover:bg-accent transition-colors"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/password-generator.tsx
git commit -m "feat: add password generator component"
```

---

### Task 3: JWT API Route

**Files:**
- Create: `app/api/jwt/route.ts`

**Interfaces:**
- Produces: `POST /api/jwt` — accepts `{ payload: object }`, returns `{ token: string }` or `{ error: string }`

- [ ] **Step 1: Create the API route**

```tsx
import { NextResponse } from "next/server"
import jwt from "jsonwebtoken"

export async function POST(request: Request) {
  const secret = process.env.JWT_SECRET

  if (!secret) {
    return NextResponse.json({ error: "JWT_SECRET is not configured on the server" }, { status: 500 })
  }

  try {
    const body = await request.json()
    const { payload, options } = body

    if (!payload || typeof payload !== "object") {
      return NextResponse.json({ error: "Payload must be a JSON object" }, { status: 400 })
    }

    const token = jwt.sign(payload, secret, {
      expiresIn: options?.expiresIn ?? "1h",
      ...options,
    })

    return NextResponse.json({ token })
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add app/api/jwt/route.ts
git commit -m "feat: add JWT signing API route"
```

---

### Task 4: JWT Generator Component

**Files:**
- Create: `components/jwt-generator.tsx`

**Interfaces:**
- Consumes: `POST /api/jwt` (API route from Task 3)
- Produces: `<JwtGenerator />` — exported default component

- [ ] **Step 1: Create the JWT generator component**

```tsx
"use client"

import { useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Copy, ShieldCheck, Loader2 } from "lucide-react"
import Swal from "sweetalert2"

const DEFAULT_PAYLOAD = `{
  "sub": "1234567890",
  "name": "John Doe",
  "role": "admin",
  "iat": 1516239022
}`

export default function JwtGenerator() {
  const [payloadText, setPayloadText] = useState(DEFAULT_PAYLOAD)
  const [token, setToken] = useState("")
  const [loading, setLoading] = useState(false)

  const handleGenerate = useCallback(async () => {
    let payload: object
    try {
      payload = JSON.parse(payloadText)
    } catch {
      Swal.fire({ icon: "error", title: "Geçersiz JSON", text: "Lütfen geçerli bir JSON girin." })
      return
    }

    setLoading(true)
    try {
      const res = await fetch("/api/jwt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload }),
      })

      const data = await res.json()
      if (!res.ok) {
        Swal.fire({ icon: "error", title: "Hata", text: data.error || "Bir hata oluştu." })
        return
      }

      setToken(data.token)
    } catch {
      Swal.fire({ icon: "error", title: "Hata", text: "Sunucuya bağlanılamadı." })
    } finally {
      setLoading(false)
    }
  }, [payloadText])

  const handleCopy = useCallback(async () => {
    if (!token) return
    try {
      await navigator.clipboard.writeText(token)
      Swal.fire({ icon: "success", title: "Kopyalandı!", timer: 1500, showConfirmButton: false, toast: true, position: "top-end" })
    } catch {
      Swal.fire({ icon: "error", title: "Kopyalanamadı", text: "Manuel olarak kopyalayın." })
    }
  }, [token])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5" />
          JWT Token Üretici
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-xs text-muted-foreground">
          Secret key <code className="text-xs bg-muted px-1 rounded">.env</code> dosyasından alınır.
        </p>

        {/* Payload textarea */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Payload (JSON)</label>
          <textarea
            value={payloadText}
            onChange={(e) => setPayloadText(e.target.value)}
            rows={6}
            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm font-mono resize-y"
          />
        </div>

        {/* Generate button */}
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground h-10 px-4 text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
          {loading ? "Üretiliyor..." : "JWT Üret"}
        </button>

        {/* Result */}
        {token && (
          <div className="flex gap-2">
            <input
              readOnly
              value={token}
              className="flex-1 h-10 rounded-md border border-input bg-transparent px-3 py-1 text-sm font-mono truncate"
            />
            <button
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-input h-10 px-3 hover:bg-accent transition-colors"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/jwt-generator.tsx
git commit -m "feat: add JWT generator component"
```

---

### Task 5: Main Page Layout

**Files:**
- Modify: `app/page.tsx` (replace default content)

**Interfaces:**
- Consumes: `<PasswordGenerator />` (Task 2), `<JwtGenerator />` (Task 4)
- Produces: rendered two-card homepage

- [ ] **Step 1: Replace page.tsx content**

```tsx
import PasswordGenerator from "@/components/password-generator"
import JwtGenerator from "@/components/jwt-generator"

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-bold tracking-tight">Şifre &amp; JWT Araçları</h1>
        </div>
      </header>
      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <PasswordGenerator />
          <JwtGenerator />
        </div>
      </main>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/page.tsx
git commit -m "feat: wire up main page with password and JWT tools"
```

---

### Task 6: Verify

- [ ] **Step 1: Build the project**

```bash
npm run build
```

Expected: no errors.

- [ ] **Step 2: Start dev server and test manually**

```bash
npm run dev
```

- Navigate to http://localhost:3000
- Test password generator: toggle sets, change length, generate, copy
- Test JWT generator: edit payload, generate, copy, verify with jwt.io
