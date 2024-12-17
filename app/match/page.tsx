'use client'

import { useState, useEffect } from "react"
import { useRouter } from 'next/navigation'
import { supabase } from "@/utils/supabase"
import { Heart, X, MessageCircle, GraduationCap, MapPin } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"
import { Session } from '@supabase/supabase-js'
import { Instagram } from "@/components/ui/icons/index"
import type { Database } from "../types/supabase"

type Profile = Database['public']['Tables']['users']['Row']

export default function MatchPage() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [session, setSession] = useState<Session | null>(null)
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session }, error } = await supabase.auth.getSession()
      if (error || !session) {
        router.push('/login')
        return
      }
      setSession(session)
      fetchProfiles()
    }
    
    checkAuth()
  }, [router])

  const fetchProfiles = async () => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
    
    if (error) {
      toast.error('Failed to fetch profiles')
      return
    }
    
    setProfiles(data || [])
  }

  const handleLike = () => {
    // Like functionality
    toast.success('Liked profile!')
    setCurrentIndex(prev => prev + 1)
  }

  const handlePass = () => {
    // Pass functionality
    setCurrentIndex(prev => prev + 1)
  }

  if (!profiles[currentIndex]) {
    return (
      <Card className="max-w-md mx-auto mt-8">
        <CardHeader>
          <CardTitle>No more profiles</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Check back later for more matches!</p>
        </CardContent>
      </Card>
    )
  }

  const profile = profiles[currentIndex]

  return (
    <div className="container mx-auto p-4">
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <Avatar className="w-32 h-32 mx-auto">
            <AvatarImage src={profile.image} alt={profile.name} />
            <AvatarFallback>{profile.name[0]}</AvatarFallback>
          </Avatar>
          <CardTitle className="text-center mt-4">{profile.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4" />
            <span>{profile.university}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span>{profile.location.city}, {profile.location.country}</span>
          </div>
          {profile.instagram && (
            <div className="flex items-center gap-2">
              <Instagram className="w-4 h-4" />
              <span>{profile.instagram}</span>
            </div>
          )}
          <div className="flex justify-center gap-4 mt-6">
            <Button onClick={handlePass} variant="outline" size="icon">
              <X className="w-6 h-6" />
            </Button>
            <Button onClick={handleLike} variant="default" size="icon">
              <Heart className="w-6 h-6" />
            </Button>
            <Button variant="outline" size="icon">
              <MessageCircle className="w-6 h-6" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 