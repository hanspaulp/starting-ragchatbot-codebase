export interface PreferenceSettings {
  min_age: number;
  max_age: number;
  max_distance: number;
  preferred_pronouns: string[];
}

export interface Profile {
  id: string;
  created_at: string;
  email: string;
  name: string;
  age: number | null;
  pronoun: string | null;
  location: {
    city: string;
    country: string;
  } | null;
  nationality_id: number | null;
  university: string | null;
  bio: string | null;
  image: string | null;
  instagram: string | null;
  interests?: {
    interests: {
      name: string;
    }
  }[];
  preferences?: PreferenceSettings;
}

export type MatchStatus = 'liked' | 'passed' | 'matched';

export interface Match {
  id: string;
  created_at: string;
  user_id: string;
  matched_user_id: string;
  status: MatchStatus;
} 