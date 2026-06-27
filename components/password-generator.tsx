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

function generatePassword(
  length: number,
  useUpper: boolean,
  useLower: boolean,
  useDigits: boolean,
  useSpecial: boolean
): string {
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
            <input
              type="checkbox"
              checked={useUpper}
              onChange={(e) => setUseUpper(e.target.checked)}
              className="accent-primary"
            />
            <span className="text-sm">A-Z</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={useLower}
              onChange={(e) => setUseLower(e.target.checked)}
              className="accent-primary"
            />
            <span className="text-sm">a-z</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={useDigits}
              onChange={(e) => setUseDigits(e.target.checked)}
              className="accent-primary"
            />
            <span className="text-sm">0-9</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={useSpecial}
              onChange={(e) => setUseSpecial(e.target.checked)}
              className="accent-primary"
            />
            <span className="text-sm">!@#$%</span>
          </label>
        </div>

        {/* Strength indicator */}
        <div className="space-y-1">
          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 rounded-full ${
                strength <= 1 ? "bg-red-500" : strength <= 2 ? "bg-yellow-500" : "bg-green-500"
              }`}
              style={{ width: `${((strength + 1) / 5) * 100}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground text-right">{STRENGTH_LABELS[strength]}</p>
        </div>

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
