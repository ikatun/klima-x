'use client'

import { useState } from 'react'

import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useLogin } from '@/hooks/use-login'

export function LoginForm() {
  const [password, setPassword] = useState('')
  const { login, pending, error } = useLogin()

  return (
    <Card className="shrink-0">
      <form
        className="space-y-4"
        onSubmit={event => {
          event.preventDefault()
          void login(password)
        }}
      >
        <label htmlFor="password" className="block text-lg font-semibold tracking-widest text-muted uppercase">
          Enter password
        </label>
        <input
          id="password"
          type="password"
          autoFocus
          autoComplete="current-password"
          value={password}
          onChange={event => setPassword(event.target.value)}
          className="min-h-14 w-full rounded-lg border-2 border-line bg-canvas px-4 font-mono text-lg focus:border-[var(--brass)] focus:outline-none"
        />
        {error && <Banner tone="error">{error}</Banner>}
        <Button type="submit" variant="primary" className="w-full" disabled={pending || password === ''}>
          {pending ? 'Checking…' : 'Log in'}
        </Button>
      </form>
    </Card>
  )
}
