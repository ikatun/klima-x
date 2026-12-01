import { useState } from 'react'

import { postLogin } from '@/lib/api-client'

export function useLogin() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()

  async function login(password: string) {
    setPending(true)
    setError(undefined)
    try {
      await postLogin(password)
      window.location.href = '/'
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Prijava nije uspjela.')
      setPending(false)
    }
  }

  return { login, pending, error }
}
