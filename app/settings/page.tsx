'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Save, Shield, Bell, Store } from 'lucide-react'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const [storeName, setStoreName] = useState('AIVENTORY Superstore')
  const [gstin, setGstin] = useState('22AAAAA0000A1Z5')
  const [address, setAddress] = useState('123 AI Boulevard, Tech Park, Bangalore 560001')

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success('Preferences saved successfully!')
  }

  return (
    <div className="p-4 md:p-8 pb-24 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">System Settings</h1>
        <p className="text-zinc-400 mt-1">Configure global store details, security tokens, and notifications.</p>
      </div>

      <div className="glass-panel p-6 rounded-2xl">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-4">
            <Store className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">Store Parameters</h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-zinc-400">Trade Store Name</label>
              <input 
                type="text" 
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full glass-input"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-400">GSTIN Identification</label>
              <input 
                type="text" 
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                className="w-full glass-input"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-400">Business Address</label>
              <textarea 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full glass-input min-h-[100px] resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-white/5">
            <button type="submit" className="glass-button flex items-center gap-2">
              <Save className="w-4 h-4" />
              Save Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
