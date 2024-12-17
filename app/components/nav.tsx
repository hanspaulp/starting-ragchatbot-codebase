'use client'

import { useRouter, usePathname } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { MessageCircle, User } from "lucide-react"

export function Navigation() {
  const router = useRouter()
  const pathname = usePathname()

  return (
    <header className="bg-white shadow-md p-4">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-600">AdventureMatch</h1>
        <nav className="flex space-x-4">
          {pathname !== '/' && (
            <Button variant="ghost" onClick={() => router.push('/')}>
              <User className="mr-2 h-4 w-4" />
              Profile
            </Button>
          )}
          {pathname !== '/match' && (
            <Button variant="ghost" onClick={() => router.push('/match')}>
              <MessageCircle className="mr-2 h-4 w-4" />
              Match
            </Button>
          )}
        </nav>
      </div>
    </header>
  )
} 