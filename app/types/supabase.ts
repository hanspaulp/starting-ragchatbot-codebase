export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          age: number
          pronoun: string
          location: {
            city: string
            country: string
          }
          university: string
          bio: string
          image: string | null
          instagram: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['users']['Insert']>
      }
      matches: {
        Row: {
          id: string
          user_id: string
          matched_user_id: string
          status: 'pending' | 'accepted' | 'rejected'
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['matches']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['matches']['Insert']>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
  }
} 