import { PreferenceSettings } from '../types'

type User = {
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
}

export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371 // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

export const calculateMatchScore = (
  user1: User,
  user2: User,
  preferences: PreferenceSettings,
  userInterests: string[] = []
): number => {
  // Early returns for deal-breakers
  if (!preferences.preferred_pronouns.includes(user2.pronoun)) return 0
  
  const distance = calculateDistance(
    user1.location.latitude,
    user1.location.longitude,
    user2.location.latitude,
    user2.location.longitude
  )
  if (distance > preferences.max_distance) return 0
  
  if (user2.age < preferences.min_age || 
      user2.age > preferences.max_age) return 0

  let score = 0
  
  // Shared interests (40%)
  const sharedInterests = user1.interests.filter(interest => 
    user2.interests.includes(interest)
  )
  score += (sharedInterests.length / Math.max(user1.interests.length, user2.interests.length)) * 40

  // Distance (30%)
  score += (1 - (distance / preferences.max_distance)) * 30

  // Age compatibility (20%)
  const ageDiff = Math.abs(user1.age - user2.age)
  const maxAgeDiff = Math.max(
    Math.abs(preferences.max_age - user1.age),
    Math.abs(preferences.min_age - user1.age)
  )
  score += (1 - (ageDiff / maxAgeDiff)) * 20

  // Preferred activities bonus (10%)
  if (userInterests.length > 0) {
    const preferredActivities = userInterests.filter(interest =>
      user2.interests.includes(interest)
    )
    score += (preferredActivities.length / userInterests.length) * 10
  }

  return Math.round(score)
} 