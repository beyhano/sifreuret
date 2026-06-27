"use client"

import { useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldCheck, Copy, Loader2 } from "lucide-react"
import Swal from "sweetalert2"

const DEFAULT_PAYLOAD = JSON.stringify(
  { sub: "1234567890", name: "John Doe", role: "admin" },
  null,
  2
)

function base64url(source: Uint8Array): string {
  return btoa(String.fromCharCode(...source))
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
}

async function generateJWT(payload: object, secret: string): Promise<string> {
  const header = { alg: "HS256", typ: "JWT" }

  const enc = new TextEncoder()
  const b64Header = base64url(enc.encode(JSON.stringify(header)))
  const b64Payload = base64url(enc.encode(JSON.stringify(payload)))
  const signingInput = `${b64Header}.${b64Payload}`

  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )

  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(signingInput))
  const b64Sig = base64url(new Uint8Array(sig))

  return `${signingInput}.${b64Sig}`
}

export default function JwtGenerator() {
  const [secret, setSecret] = useState("")
  const [payload, setPayload] = useState(DEFAULT_PAYLOAD)
  const [token, setToken] = useState("")
  const [loading, setLoading] = useState(false)

  const handleGenerate = useCallback(async () => {
    if (!secret.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Secret gerekli",
        text: "Lütfen bir secret key girin.",
      })
      return
    }
    try {
      const parsed = JSON.parse(payload)
      setLoading(true)
      const jwt = await generateJWT(parsed, secret)
      setToken(jwt)
    } catch {
      Swal.fire({ icon: "error", title: "Geçersiz JSON", text: "Lütfen geçerli bir JSON girin." })
    } finally {
      setLoading(false)
    }
  }, [secret, payload])

  const handleCopy = useCallback(async () => {
    if (!token) return
    try {
      await navigator.clipboard.writeText(token)
      Swal.fire({
        icon: "success",
        title: "Kopyalandı!",
        timer: 1500,
        showConfirmButton: false,
        toast: true,
        position: "top-end",
      })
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
        <p className="text-xs text-muted-foreground">Secret key&apos;i aşağıya girin.</p>

        <input
          type="password"
          placeholder="Secret key"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          className="w-full rounded-md border border-input bg-transparent h-10 px-3 py-1 text-sm font-mono"
        />

        <textarea
          rows={6}
          value={payload}
          onChange={(e) => setPayload(e.target.value)}
          className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm font-mono resize-none"
        />

        <button
          onClick={handleGenerate}
          disabled={loading || !secret.trim()}
          className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground h-10 px-4 text-sm font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ShieldCheck className="h-4 w-4" />
          )}
          JWT Üret
        </button>

        {token && (
          <div className="flex gap-2">
            <input
              readOnly
              value={token.length > 60 ? `${token.slice(0, 57)}...` : token}
              className="flex-1 h-10 rounded-md border border-input bg-transparent px-3 py-1 text-sm font-mono truncate"
              title={token}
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
