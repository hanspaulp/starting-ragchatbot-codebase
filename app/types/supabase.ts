export type MatchStatus = 'liked' | 'passed' | 'matched'

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          created_at: string
          email: string
          name: string
          age: number | null
          pronoun: string | null
          location: { city: string; country: string } | null
          nationality_id: number | null
          university: string | null
          bio: string | null
          image: string | null
          instagram: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          email: string
          name: string
          age?: number | null
          pronoun?: string | null
          location?: { city: string; country: string } | null
          nationality_id?: number | null
          university?: string | null
          bio?: string | null
          image?: string | null
          instagram?: string | null
        }
        Update: {
          email?: string
          name?: string
          age?: number | null
          pronoun?: string | null
          location?: { city: string; country: string } | null
          nationality_id?: number | null
          university?: string | null
          bio?: string | null
          image?: string | null
          instagram?: string | null
        }
      }
      matches: {
        Row: {
          id: string
          created_at: string
          user_id: string
          matched_user_id: string
          status: MatchStatus
        }
        Insert: {
          id?: string
          created_at?: string
          user_id: string
          matched_user_id: string
          status: MatchStatus
        }
        Update: {
          status?: MatchStatus
        }
      }
      user_preferences: {
        Row: {
          user_id: string
          min_age: number
          max_age: number
          max_distance: number
          preferred_pronouns: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          min_age?: number
          max_age?: number
          max_distance?: number
          preferred_pronouns?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          min_age?: number
          max_age?: number
          max_distance?: number
          preferred_pronouns?: string[]
          updated_at?: string
        }
      }
      interests: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          name?: string
        }
      }
      user_interests: {
        Row: {
          user_id: string
          interest_id: number
        }
        Insert: {
          user_id: string
          interest_id: number
        }
        Update: {
          interest_id?: number
        }
      }
      nationalities: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          name?: string
        }
      }
      messages: {
        Row: {
          id: string
          created_at: string
          sender_id: string
          receiver_id: string
          content: string
        }
        Insert: {
          id?: string
          created_at?: string
          sender_id: string
          receiver_id: string
          content: string
        }
        Update: {
          content?: string
        }
      }
      waitlist: {
        Row: {
          id: string
          email: string
          signed_up_at: string
          created_at: string
          invite_code: string | null
          invite_sent: boolean
          invite_sent_at: string | null
          invite_expires_at: string | null
          invite_used: boolean
        }
        Insert: {
          id?: string
          email: string
          signed_up_at?: string
          created_at?: string
          invite_code?: string | null
          invite_sent?: boolean
          invite_sent_at?: string | null
          invite_expires_at?: string | null
          invite_used?: boolean
        }
        Update: {
          invite_code?: string | null
          invite_sent?: boolean
          invite_sent_at?: string | null
          invite_expires_at?: string | null
          invite_used?: boolean
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
  }
} 