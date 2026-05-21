"use client"

import { useNetworkStatus } from '@/hooks/useNetwork'
import { useEffect } from 'react'
import toast from 'react-hot-toast'

export default function NetworkStatus() {
  const { online } = useNetworkStatus()

  useEffect(() => {
    if (!online) {
      try { toast.error('You are offline — some features may be unavailable') } catch (e) {}
    } else {
      try { toast.success('Back online') } catch (e) {}
    }
  }, [online])

  return null
}
