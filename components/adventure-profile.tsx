'use client'

import { useState, useEffect, useCallback } from "react"
import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { Heart, X, MessageCircle, Snowflake, MountainSnow, GraduationCap, Waves, Compass, Globe, MapPin, User, Instagram, RefreshCw } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

type User = {
  id: string
  name: string
  age: number
  pronoun: string
  location: { city: string; country: string }
  nationality: string
  university: string
  bio: string
  interests: string[]
  image: string
  instagram: string
}

interface Interest {
  name: string
}

interface UserInterest {
  interests: Interest
}

const interestIcons: { [key: string]: React.ReactElement } = {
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
}

export function AdventureProfileComponent() {
  const [currentUserIndex, setCurrentUserIndex] = useState(0)
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [debugInfo, setDebugInfo] = useState<string>('')

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  const initializeApp = useCallback(async () => {
    if (!supabaseUrl || !supabaseAnonKey) {
      console.error('Supabase URL or Anon Key is missing')
      setError('Configuration error. Please check the console.')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      setDebugInfo('Initializing app...')

      const supabase = createClient(supabaseUrl, supabaseAnonKey)

      // Test the connection
      const { error } = await supabase.from('users').select('id').limit(1)
      if (error) throw error

      await checkUser(supabase)
      await fetchUsers(supabase)

      setDebugInfo('App initialized successfully')
    } catch (error) {
      console.error('Error initializing app:', error)
      if (error instanceof Error) {
        setError(`Failed to initialize app: ${error.message}`)
        setDebugInfo(`Error details: ${JSON.stringify(error)}`)
      } else {
        setError('Failed to initialize app: An unknown error occurred')
        setDebugInfo(`Error details: ${JSON.stringify(error)}`)
      }
    } finally {
      setLoading(false)
    }
  }, [supabaseUrl, supabaseAnonKey])

  useEffect(() => {
    initializeApp()
  }, [initializeApp])

  async function fetchUsers(supabase: SupabaseClient) {
    try {
      setDebugInfo('Fetching users...')
      const { data, error } = await supabase
        .from('users')
        .select(`
          *,
          nationalities(name),
          user_interests(interests(name))
        `)
    
      if (error) {
        console.error('Supabase error:', error)
        throw new Error(error.message)
      }

      setDebugInfo(`Fetched data: ${JSON.stringify(data)}`)

      if (!data || data.length === 0) {
        throw new Error('No users found')
      }

      const formattedUsers = data.map(user => ({
        ...user,
        nationality: user.nationalities?.name || 'Unknown',
        interests: user.user_interests?.map((ui: UserInterest) => ui.interests?.name) || []
      }))

      setDebugInfo(`Formatted users: ${JSON.stringify(formattedUsers)}`)

      setUsers(formattedUsers)
    } catch (error) {
      console.error('Error fetching users:', error)
      throw error
    }
  }

  async function checkUser(supabase: SupabaseClient) {
    try {
      setDebugInfo('Checking user...')
      const { data: { user } } = await supabase.auth.getUser()
      setIsAuthenticated(!!user)
      setDebugInfo(`User authenticated: ${!!user}`)
    } catch (error) {
      console.error('Error checking user:', error)
      throw error
    }
  }

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabaseUrl || !supabaseAnonKey) {
      setError('Configuration error. Unable to sign up.')
      return
    }
    const supabase = createClient(supabaseUrl, supabaseAnonKey)
    try {
      setDebugInfo('Signing up...')
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) throw error
      setDebugInfo('Sign up successful')
      alert('Check your email for the login link!')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      setError(`Sign up failed: ${errorMessage}`)
      setDebugInfo(`Sign up error: ${JSON.stringify(error)}`)
    }
  }

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabaseUrl || !supabaseAnonKey) {
      setError('Configuration error. Unable to sign in.')
      return
    }
    const supabase = createClient(supabaseUrl, supabaseAnonKey)
    try {
      setDebugInfo('Signing in...')
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      setIsAuthenticated(true)
      setDebugInfo('Sign in successful')
      fetchUsers(supabase)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      setError(`Sign in failed: ${errorMessage}`)
      setDebugInfo(`Sign in error: ${JSON.stringify(error)}`)
    }
  }

  const handleSignOut = async () => {
    if (!supabaseUrl || !supabaseAnonKey) {
      setError('Configuration error. Unable to sign out.')
      return
    }
    const supabase = createClient(supabaseUrl, supabaseAnonKey)
    try {
      setDebugInfo('Signing out...')
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      setIsAuthenticated(false)
      setDebugInfo('Sign out successful')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      setError(`Sign out failed: ${errorMessage}`)
      setDebugInfo(`Sign out error: ${JSON.stringify(error)}`)
    }
  }

  const handleLike = () => {
    goToNextUser()
  }

  const handlePass = () => {
    goToNextUser()
  }

  const goToNextUser = () => {
    setCurrentUserIndex((prevIndex) => (prevIndex + 1) % users.length)
  }

  const handleRetry = () => {
    initializeApp()
  }

  if (loading) return <div className="flex justify-center items-center h-screen">Loading... Please wait.</div>
  if (error) return (
    <div className="flex flex-col justify-center items-center h-screen space-y-4">
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
      <Button onClick={handleRetry} className="flex items-center space-x-2">
        <RefreshCw className="h-4 w-4" />
        <span>Retry Connection</span>
      </Button>
      <details className="text-sm text-gray-500">
        <summary>Debug Information</summary>
        <pre>{debugInfo}</pre>
      </details>
    </div>
  )

  const currentUser = users[currentUserIndex]

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-100 to-green-200">
      <header className="bg-white shadow-md p-4">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">AdventureMatch</h1>
          <nav>
            {isAuthenticated ? (
              <Button onClick={handleSignOut} variant="ghost">
                Sign Out
              </Button>
            ) : (
              <Button variant="ghost">
                <MessageCircle className="mr-2 h-4 w-4" />
                Messages
              </Button>
            )}
          </nav>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        {!isAuthenticated ? (
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle>Sign In or Sign Up</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit">Sign In</Button>
              </form>
              <div className="mt-4">
                <Button onClick={handleSignUp} variant="outline">Sign Up</Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="text-center">Discover Adventurous People Worldwide</CardTitle>
            </CardHeader>
            <CardContent>
              {currentUser ? (
                <div className="flex flex-col items-center space-y-6">
                  <Avatar className="w-64 h-64">
                    <AvatarImage src={currentUser.image} alt={currentUser.name} />
                    <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="text-center">
                    <h2 className="text-3xl font-semibold">{currentUser.name}, {currentUser.age}</h2>
                    <p className="text-lg text-gray-600 mt-1">{currentUser.pronoun}</p>
                    <div className="flex items-center justify-center space-x-2 mt-2">
                      <div className="flex items-center space-x-1">
                        <Globe className="h-5 w-5 text-gray-600" />
                        <span className="text-gray-600">{currentUser.nationality}</span>
                      </div>
                      <span className="text-gray-600">•</span>
                      <div className="flex items-center space-x-1">
                        <MapPin className="h-5 w-5 text-gray-600" />
                        <span className="text-gray-600">{currentUser.location.city}, {currentUser.location.country}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <GraduationCap className="h-5 w-5 text-gray-600" />
                    <span className="text-sm text-gray-600">{currentUser.university}</span>
                  </div>
                  <p className="text-center text-lg text-muted-foreground">{currentUser.bio}</p>
                  <div className="flex flex-wrap justify-center gap-2.5">
                    {currentUser.interests.map((interest, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center space-x-1.5 px-2.5 py-1.5 text-sm">
                        {interestIcons[interest]}
                        <span>{interest}</span>
                      </Badge>
                    ))}
                  </div>
                  <a
                    href={`https://www.instagram.com/${currentUser.instagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 text-pink-500 hover:text-pink-600 transition-colors"
                  >
                    <Instagram className="h-5 w-5" />
                    <span>@{currentUser.instagram}</span>
                  </a>
                  <div className="flex space-x-4">
                    <Button onClick={handlePass} variant="outline" size="icon" className="rounded-full w-14 h-14">
                      <X className="h-6 w-6" />
                    </Button>
                    <Button onClick={handleLike} variant="default" size="icon" className="rounded-full w-14 h-14 bg-blue-500 hover:bg-blue-600">
                      <Heart className="h-6 w-6" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center">No users found</div>
              )}
            </CardContent>
          </Card>
        )}
      </main>
      <footer className="mt-8 text-center text-sm text-gray-500">
        <details>
          <summary>Debug Information</summary>
          <pre>{debugInfo}</pre>
        </details>
      </footer>
    </div>
  )
}