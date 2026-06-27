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
