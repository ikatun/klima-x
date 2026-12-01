import { LoginForm } from '@/components/LoginForm'

// Uneven spacers keep the form in the upper part of the screen, clear of the on-screen keyboard.
export default function LoginPage() {
  return (
    <main className="mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden px-4 pt-[env(safe-area-inset-top)]">
      <div className="min-h-3 flex-1" />
      <h1 className="mb-4 shrink-0 text-center text-3xl font-bold">AC Control</h1>
      <LoginForm />
      <div className="min-h-3 flex-[2]" />
    </main>
  )
}
