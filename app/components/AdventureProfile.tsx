'use client'

import { useRouter } from 'next/navigation'
import { useState, useEffect, useCallback } from 'react'
import { createSupabaseClient } from '../../utils/supabase'
import { User } from '@supabase/supabase-js'

export default function AdventureProfile() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)

  const initializeApp = useCallback(async () => {
    const supabase = createSupabaseClient()
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return router.push('/login')
      }
      setUser(user)
    } catch (error) {
      console.error('Error initializing app:', error)
    } finally {
      setIsLoading(false)
    }
  }, [router])

  useEffect(() => {
    initializeApp()
  }, [initializeApp])
  

  if (isLoading) return <div>Loading...</div>
  if (!user) return <div>Please log in</div>

  return (
    <div>
      {/* Your component content */}
    </div>
  )
} 