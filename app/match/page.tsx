'use client'

import { useState, useRef, useEffect, useCallback } from "react"
import { Heart, X, MessageCircle, Snowflake, MountainSnow, GraduationCap, Waves, Compass, MapPin, Instagram } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClientSupabaseClient } from "../utils/supabase/client"
import { Database } from "../types/supabase"
import { toast } from 'sonner'
import Image from 'next/image'

type Profile = Database['public']['Tables']['users']['Row'] & {
  user_interests: Array<{ interests: { name: string } }>
}

type Interest = keyof typeof interestIcons

const interestIcons = {
  "Cold water swimming": <Snowflake className="h-4 w-4" />,
  "Skiing": <MountainSnow className="h-4 w-4" />,
  "Climbing": <MountainSnow className="h-4 w-4" />,
  "Pier jumping": <Waves className="h-4 w-4" />,
  "Mountain biking": <MountainSnow className="h-4 w-4" />,
  "Open water swimming": <Waves className="h-4 w-4" />,
  "Rock climbing": <MountainSnow className="h-4 w-4" />,
  "Surfing": <Waves className="h-4 w-4" />,
  "Mountaineering": <MountainSnow className="h-4 w-4" />,
  "Cold plunges": <Snowflake className="h-4 w-4" />,
  "Skydiving": <Compass className="h-4 w-4" />
} as const

export default function MatchPage() {
  const router = useRouter()
  const [users, setUsers] = useState<Profile[]>([])
  const [currentUserIndex, setCurrentUserIndex] = useState(0)
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null)
  const [swipeOffset, setSwipeOffset] = useState(0)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const cardRef = useRef<HTMLDivElement | null>(null)

  const goToNextUser = useCallback(() => {
    setCurrentUserIndex((prevIndex) => (prevIndex + 1) % users.length)
    setSwipeDirection(null)
    setSwipeOffset(0)
  }, [users.length])

  useEffect(() => {
    const checkAuthAndFetchUsers = async () => {
      const supabase = createClientSupabaseClient()
      
      try {
        // Check if user is authenticated
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          router.push('/login')
          return
        }

        // Check if user has profile
        const { data: profile } = await supabase
          .from('users')
          .select()
          .eq('id', user.id)
          .single()

        if (!profile) {
          router.push('/profile/create')
          return
        }

        // Fetch potential matches with their interests
        const { data: matches } = await supabase
          .from('users')
          .select(`
            id,
            name,
            age,
            pronoun,
            location,
            nationality_id,
            university,
            bio,
            image,
            instagram,
            user_interests (
              interests (
                name
              )
            )
          `)
          .neq('id', user.id)
          .not('id', 'in', (
            // Exclude users that have already been matched/passed
            await supabase
              .from('matches')
              .select('matched_user_id')
              .eq('user_id', user.id)
          ).data?.map(m => m.matched_user_id) || [])

        if (matches) {
          setUsers(matches as unknown as Profile[])
        }
      } catch (error) {
        console.error('Error fetching matches:', error)
        toast.error('Failed to load matches')
      } finally {
        setLoading(false)
      }
    }

    checkAuthAndFetchUsers()
  }, [router])

  const handleLike = useCallback(async () => {
    if (actionLoading) return
    
    const supabase = createClientSupabaseClient()
    const currentUser = users[currentUserIndex]
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    try {
      setActionLoading(true)
      // Check if there's a mutual match
      const { data: existingMatch } = await supabase
        .from('matches')
        .select()
        .eq('user_id', currentUser.id)
        .eq('matched_user_id', user.id)
        .eq('status', 'liked')
        .single()

      if (existingMatch) {
        // It's a match! Update both records to 'matched'
        await supabase
          .from('matches')
          .update({ status: 'matched' })
          .eq('id', existingMatch.id)

        await supabase
          .from('matches')
          .insert({
            user_id: user.id,
            matched_user_id: currentUser.id,
            status: 'matched'
          })

        toast.success("It's a match! 🎉")
      } else {
        // Record the like
        await supabase
          .from('matches')
          .insert({
            user_id: user.id,
            matched_user_id: currentUser.id,
            status: 'liked'
          })
      }

      setSwipeDirection('right')
      setTimeout(goToNextUser, 300)
    } catch (error) {
      console.error('Error handling like:', error)
      toast.error('Failed to process match')
    } finally {
      setActionLoading(false)
    }
  }, [actionLoading, currentUserIndex, users, goToNextUser])

  const handlePass = useCallback(async () => {
    if (actionLoading) return
    
    const supabase = createClientSupabaseClient()
    const currentUser = users[currentUserIndex]
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    try {
      setActionLoading(true)
      // Record the pass
      await supabase
        .from('matches')
        .insert({
          user_id: user.id,
          matched_user_id: currentUser.id,
          status: 'passed'
        })

      setSwipeDirection('left')
      setTimeout(goToNextUser, 300)
    } catch (error) {
      console.error('Error handling pass:', error)
      toast.error('Failed to process pass')
    } finally {
      setActionLoading(false)
    }
  }, [actionLoading, currentUserIndex, users, goToNextUser])

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      touchStartX.current = e.touches[0].clientX
    }

    const handleTouchMove = (e: TouchEvent) => {
      if (touchStartX.current === null) return
      const currentX = e.touches[0].clientX
      const diff = currentX - touchStartX.current
      setSwipeOffset(diff)
    }

    const handleTouchEnd = (e: TouchEvent) => {
      if (touchStartX.current === null) return
      const touchEndX = e.changedTouches[0].clientX
      const diff = touchEndX - touchStartX.current

      if (Math.abs(diff) > 100) {
        if (diff > 0) {
          handleLike()
        } else {
          handlePass()
        }
      } else {
        setSwipeOffset(0)
      }
      touchStartX.current = null
    }

    const card = cardRef.current
    if (!card) return

    card.addEventListener('touchstart', handleTouchStart)
    card.addEventListener('touchmove', handleTouchMove)
    card.addEventListener('touchend', handleTouchEnd)

    return () => {
      card.removeEventListener('touchstart', handleTouchStart)
      card.removeEventListener('touchmove', handleTouchMove)
      card.removeEventListener('touchend', handleTouchEnd)
    }
  }, [handleLike, handlePass])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading potential matches...</p>
      </div>
    )
  }

  if (users.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>No more matches available at the moment.</p>
      </div>
    )
  }

  const currentUser = users[currentUserIndex]

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-100 to-green-200 pb-8">
      <header className="bg-white shadow-md p-4 mb-8">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">AdventureMatch</h1>
          <Link href="/messages">
            <Button variant="ghost">
              <MessageCircle className="mr-2 h-4 w-4" />
              Messages
            </Button>
          </Link>
        </div>
      </header>
      <main className="container mx-auto px-4">
        <Card 
          ref={cardRef}
          className={`max-w-md mx-auto overflow-hidden transition-transform duration-300 ease-out ${
            swipeDirection === 'left' ? '-translate-x-full' : 
            swipeDirection === 'right' ? 'translate-x-full' : 
            ''
          }`}
          style={{ transform: swipeOffset ? `translateX(${swipeOffset}px)` : undefined }}
        >
          <div className="relative aspect-[3/4] w-full">
            <Image
              src={currentUser.image || "/placeholder.svg?height=800&width=600&text=👩"}
              alt={currentUser.name}
              width={600}
              height={800}
              className="object-cover w-full h-full"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-6">
              <h2 className="text-3xl font-semibold text-white">{currentUser.name}, {currentUser.age}</h2>
              <p className="text-lg text-gray-200 mt-1">{currentUser.pronoun}</p>
              <div className="flex items-center space-x-2 mt-2 text-gray-200">
                <MapPin className="h-5 w-5" />
                <span>
                  {currentUser.location ? 
                    `${currentUser.location.city}, ${currentUser.location.country}` : 
                    'Location not set'}
                </span>
              </div>
            </div>
          </div>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2 mb-4">
              <GraduationCap className="h-5 w-5 text-gray-600" />
              <span className="text-sm text-gray-600">{currentUser.university}</span>
            </div>
            <p className="text-lg text-gray-700 mb-4">{currentUser.bio}</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {currentUser.user_interests?.map((ui: { interests: { name: string } }, index: number) => (
                <Badge key={index} variant="secondary" className="flex items-center space-x-1.5 px-2.5 py-1.5 text-sm">
                  {interestIcons[ui.interests.name as Interest] || <Compass className="h-4 w-4" />}
                  <span>{ui.interests.name}</span>
                </Badge>
              ))}
            </div>
            {currentUser.instagram && (
              <div className="flex items-center space-x-4 mb-6">
                <a
                  href={`https://www.instagram.com/${currentUser.instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-2 text-pink-500 hover:text-pink-600 transition-colors"
                >
                  <Instagram className="h-5 w-5" />
                  <span>@{currentUser.instagram}</span>
                </a>
              </div>
            )}
            <div className="flex justify-center space-x-4">
              <Button 
                onClick={handlePass} 
                variant="outline" 
                size="icon" 
                className="rounded-full w-14 h-14 bg-white shadow-lg"
                disabled={actionLoading}
              >
                <X className="h-6 w-6 text-red-500" />
              </Button>
              <Button 
                onClick={handleLike} 
                variant="default" 
                size="icon" 
                className="rounded-full w-14 h-14 bg-blue-500 hover:bg-blue-600 shadow-lg"
                disabled={actionLoading}
              >
                <Heart className="h-6 w-6 text-white" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
} 