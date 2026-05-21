"use client"

import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

export default function ServiceWorkerStatus() {
  const [registered, setRegistered] = useState<boolean | null>(null)

  useEffect(() => {
    if (!('serviceWorker' in navigator)) {
      setRegistered(false)
      return
    }

    let mounted = true
    navigator.serviceWorker.getRegistration().then((reg) => {
      if (!mounted) return
      const ok = !!reg
      setRegistered(ok)
      if (!ok) {
        try { toast('Service worker not registered — offline support limited') } catch (e) {}
      }
    }).catch(() => {
      setRegistered(false)
    })

    return () => { mounted = false }
  }, [])

  return null
}
