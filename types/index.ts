export interface PreferenceSettings {
  ageRange: {
    min: number;
    max: number;
  };
  maxDistance: number;
  lookingFor: string[];
  interests: string[];
}

export interface Profile {
  id: string;
  email: string;
  name: string;
  age: number;
  pronoun: string;
  location: {
    city: string;
    country: string;
  };
  university: string;
  bio: string;
  instagram: string | null;
  image: string | null | undefined;
  preferences?: PreferenceSettings;
} 