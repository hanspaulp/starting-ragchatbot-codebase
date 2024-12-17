export type PreferenceSettings = {
  ageRange: { min: number; max: number }
  maxDistance: number  // in kilometers
  interests: string[]
  lookingFor: string[] // pronouns they're interested in
  location: {
    latitude: number
    longitude: number
  }
}

export type User = {
  id: string
  name: string
  age: number
  pronoun: string
  city: string
  country: string
  nationality: string
  university: string
  bio: string
  image: string
  instagram: string
  interests: string[]
  location: {
    latitude: number
    longitude: number
  }
  preferences?: PreferenceSettings
}

export type Match = {
  id: string
  userId: string
  matchedUserId: string
  status: 'pending' | 'accepted' | 'rejected'
  createdAt: string
} 