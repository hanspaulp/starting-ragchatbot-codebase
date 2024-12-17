'use client'

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/utils/supabase"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { Session } from '@supabase/supabase-js'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function CreateProfilePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [session, setSession] = useState<Session | null>(null)
  const authListener = useRef<{ subscription: { unsubscribe: () => void } } | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    pronoun: '',
    city: '',
    country: '',
    university: '',
    bio: '',
    instagram: '',
    image: null as string | null
  })

  // Check authentication
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session }, error } = await supabase.auth.getSession()
      if (error || !session) {
        router.push('/login')
        return
      }
      setSession(session)
      setLoading(false)
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (!session) {
        router.push('/login')
      }
    })

    authListener.current = { subscription }
    checkAuth()

    return () => {
      authListener.current?.subscription?.unsubscribe()
    }
  }, [router])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true)
      const file = e.target.files?.[0]
      if (!file) {
        toast.error('Please select a file')
        return
      }
      if (!session?.user?.id) {
        toast.error('Please log in first')
        return
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB')
        return
      }

      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif']
      if (!allowedTypes.includes(file.type)) {
        toast.error('File type must be JPEG, PNG or GIF')
        return
      }

      const fileExt = file.name.split('.').pop()
      const fileName = `${Math.random().toString(36).slice(2)}_${session.user.id}.${fileExt}`
      const filePath = `${fileName}`

      console.log('Attempting to upload:', { fileName, filePath, fileSize: file.size, fileType: file.type })

      const { error: uploadError, data } = await supabase.storage
        .from('profiles')
        .upload(filePath, file, { 
          upsert: true,
          contentType: file.type
        })

      if (uploadError) {
        console.error('Upload error:', uploadError)
        toast.error(uploadError.message || 'Failed to upload file')
        return
      }

      console.log('Upload successful:', data)

      const { data: urlData } = supabase.storage
        .from('profiles')
        .getPublicUrl(filePath)

      const publicUrl = urlData?.publicUrl
      console.log('Public URL:', publicUrl)

      if (!publicUrl) {
        toast.error('Failed to get public URL')
        return
      }

      setFormData(prev => ({
        ...prev,
        image: publicUrl
      }))

      toast.success('Image uploaded successfully!')
    } catch (err) {
      const error = err as Error
      console.error('Error uploading image:', error)
      toast.error(error.message || 'Failed to upload image')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      setLoading(true)
      
      if (!session?.user?.id) {
        toast.error('Please log in first')
        return
      }

      // Validate required fields
      if (!formData.name || !formData.age || !formData.city || 
          !formData.country || !formData.university || !formData.bio || !formData.image) {
        toast.error('Please fill in all required fields')
        return
      }

      // Validate pronoun
      const validPronouns = ['he/him', 'she/her', 'they/them']
      if (!formData.pronoun || !validPronouns.includes(formData.pronoun)) {
        toast.error('Please select a valid pronoun')
        return
      }

      // Validate age
      const age = parseInt(formData.age)
      if (isNaN(age) || age < 18 || age > 100) {
        toast.error('Please enter a valid age between 18 and 100')
        return
      }

      if (!session.user.email) {
        toast.error('User email not found')
        return
      }

      const userData = {
        id: session.user.id,
        email: session.user.email,
        name: formData.name,
        age: age,
        pronoun: formData.pronoun,
        location: {
          city: formData.city,
          country: formData.country
        },
        university: formData.university,
        bio: formData.bio,
        instagram: formData.instagram || null,
        image: formData.image
      }

      console.log('Attempting to insert user data:', userData)

      // First check if user already exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('id', session.user.id)
        .single()

      if (existingUser) {
        // Update existing user
        const { error: updateError } = await supabase
          .from('users')
          .update(userData)
          .eq('id', session.user.id)

        if (updateError) {
          console.error('Update error:', updateError)
          throw updateError
        }
      } else {
        // Insert new user
        const { error: insertError } = await supabase
          .from('users')
          .insert([userData])

        if (insertError) {
          console.error('Insert error:', insertError)
          throw insertError
        }
      }

      toast.success('Profile created successfully!')
      router.push('/match')
    } catch (err) {
      console.error('Full error object:', err)
      let errorMessage = 'Failed to create profile'
      
      if (err instanceof Error) {
        errorMessage = err.message
      } else if (typeof err === 'object' && err !== null) {
        const errorObj = err as { message?: string, details?: string }
        errorMessage = errorObj.message || errorObj.details || errorMessage
      }
      
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-center">Create Your Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={session?.user?.email || ''}
                disabled
                className="bg-gray-50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="age">Age</Label>
              <Input
                id="age"
                name="age"
                type="number"
                min="18"
                max="100"
                value={formData.age}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pronoun">Pronoun</Label>
              <Select 
                value={formData.pronoun}
                onValueChange={(value) => handleSelectChange('pronoun', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select your pronoun" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="he/him">he/him</SelectItem>
                  <SelectItem value="she/her">she/her</SelectItem>
                  <SelectItem value="they/them">they/them</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="university">University</Label>
              <Input
                id="university"
                name="university"
                value={formData.university}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                required
                className="h-32"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="instagram">Instagram (optional)</Label>
              <Input
                id="instagram"
                name="instagram"
                value={formData.instagram}
                onChange={handleChange}
                placeholder="@username"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Profile Image</Label>
              <Input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
                required
              />
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={loading || uploading}
            >
              {loading ? 'Creating Profile...' : 'Create Profile'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}