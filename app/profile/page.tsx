'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Shield, Phone, Mail, Award } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const [name, setName] = useState('Admin User')
  const [phone, setPhone] = useState('+91 98765 43210')

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success('Profile details updated successfully!')
  }

  return (
    <div className="p-4 md:p-8 pb-24 max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
          <User className="w-8 h-8 text-purple-400" />
          Operator Profile
        </h1>
        <p className="text-zinc-400 mt-1">Configure user login credentials and authorization roles.</p>
      </div>

      <div className="glass-panel p-6 rounded-2xl">
        <form onSubmit={handleUpdate} className="space-y-6">
          <div className="flex items-center gap-6 pb-6 border-b border-white/5">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-3xl font-bold text-white shadow-lg">
              AD
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">{name}</h3>
              <span className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Award className="w-3.5 h-3.5" />
                Administrator
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-zinc-400">Operator Full Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full glass-input"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-400">Operator Phone</label>
              <input 
                type="tel" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full glass-input"
              />
            </div>
            <div className="space-y-1 opacity-70">
              <label className="text-xs text-zinc-400">Authenticated Email</label>
              <input 
                type="email" 
                value="admin@aiventory.com" 
                disabled
                className="w-full glass-input cursor-not-allowed"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-white/5">
            <button type="submit" className="glass-button">
              Save Operator Info
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
