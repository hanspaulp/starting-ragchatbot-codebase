import { Redis } from '@upstash/redis'

const redis = new Redis({
  url: process.env.REDIS_URL!,
  token: process.env.REDIS_TOKEN!,
})

export async function rateLimit(ip: string) {
  const attempts = await redis.incr(`invite-attempts:${ip}`)
  await redis.expire(`invite-attempts:${ip}`, 3600) // 1 hour

  if (attempts > 5) {
    return false
  }
  return true
} 