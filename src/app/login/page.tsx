import { LoginForm } from '@/components/LoginForm'

export default function LoginPage() {
  return (
    <main className="mx-auto flex h-dvh w-full max-w-md flex-col justify-center gap-6 overflow-y-auto overscroll-contain px-4 py-8">
      <h1 className="text-3xl font-bold">AC Control</h1>
      <LoginForm />
    </main>
  )
}
