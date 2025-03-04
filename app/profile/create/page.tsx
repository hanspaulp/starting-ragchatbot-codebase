"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClientSupabaseClient } from "../../utils/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

const interests = [
  "Cold water swimming",
  "Skiing",
  "Climbing",
  "Pier jumping",
  "Mountain biking",
  "Open water swimming",
  "Rock climbing",
  "Surfing",
  "Mountaineering",
  "Cold plunges",
  "Skydiving",
];

export default function CreateProfile() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [nationalities, setNationalities] = useState<
    { id: number; name: string }[]
  >([]);
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    pronoun: "",
    city: "",
    country: "",
    university: "",
    bio: "",
    instagram: "",
    nationality_id: "",
  });
  const [preferences, setPreferences] = useState({
    minAge: "18",
    maxAge: "100",
    maxDistance: "50",
    preferredPronouns: [] as string[],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch nationalities on component mount
  useEffect(() => {
    const fetchNationalities = async () => {
      try {
        const supabase = createClientSupabaseClient();

        // First check if user is authenticated
        const {
          data: { session },
          error: authError,
        } = await supabase.auth.getSession();

        if (authError) {
          console.error("Auth error:", authError);
          toast.error("Authentication error. Please try logging in again.");
          router.push("/login");
          return;
        }

        if (!session) {
          console.error("No session found");
          toast.error("Please log in to continue");
          router.push("/login");
          return;
        }

        console.log("Authenticated user:", session.user.id);
        console.log("Fetching nationalities from Supabase...");

        // Get the raw response to check headers and status
        const { data, error, status, statusText } = await supabase
          .from("nationalities")
          .select("id, name")
          .order("name");

        // Debug: Log the full response
        console.log("Full Supabase Response:", {
          status,
          statusText,
          error,
          data,
          headers: status ? "Available in Network tab" : "No status",
          session: session
            ? {
                accessToken: session.access_token ? "Present" : "Missing",
                user: session.user
                  ? {
                      id: session.user.id,
                      email: session.user.email,
                      role: session.user.role,
                    }
                  : "Missing",
              }
            : "No session",
        });

        if (error) {
          console.error("Supabase error details:", {
            message: error.message,
            details: error.details,
            hint: error.hint,
            code: error.code,
          });
          toast.error(`Database error: ${error.message}`);
          return;
        }

        if (!data || data.length === 0) {
          console.warn("No nationalities found in database");
          toast.error("No nationalities available in the database");
          return;
        }

        console.log("Successfully fetched nationalities:", data);
        setNationalities(data);
      } catch (error) {
        console.error("Exception in fetchNationalities:", error);
        toast.error(
          "Failed to load nationalities. Please check console for details."
        );
      }
    };

    fetchNationalities();
  }, [router]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePronounSelect = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      pronoun: value,
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleInterestClick = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Required fields validation
    if (!imageFile) newErrors.image = "Profile picture is required";
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.age) newErrors.age = "Age is required";
    if (!formData.pronoun) newErrors.pronoun = "Pronoun is required";
    if (!formData.city.trim()) newErrors.city = "City is required";
    if (!formData.country.trim()) newErrors.country = "Country is required";
    if (!formData.nationality_id)
      newErrors.nationality = "Nationality is required";
    if (!formData.bio.trim()) newErrors.bio = "Bio is required";
    if (selectedInterests.length === 0)
      newErrors.interests = "Select at least one interest";

    // Age validation
    if (
      formData.age &&
      (parseInt(formData.age) < 18 || parseInt(formData.age) > 100)
    ) {
      newErrors.age = "Age must be between 18 and 100";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form before submission
    if (!validateForm()) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClientSupabaseClient();

      // Get current user
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      console.log("Auth check:", { user, userError });

      if (userError) {
        console.error("User error:", userError);
        throw userError;
      }

      if (!user) {
        console.error("No user found");
        router.push("/login");
        return;
      }

      let imageUrl = null;
      if (imageFile) {
        console.log("Uploading image...", {
          fileName: imageFile.name,
          fileSize: imageFile.size,
          fileType: imageFile.type,
        });

        try {
          // Upload image to storage
          const fileExt = imageFile.name.split(".").pop();
          const filePath = `${user.id}-${Date.now()}.${fileExt}`;

          const { error: uploadError, data: uploadData } =
            await supabase.storage
              .from("profiles")
              .upload(filePath, imageFile, {
                cacheControl: "3600",
                upsert: false,
              });

          if (uploadError) {
            console.error("Detailed upload error:", {
              message: uploadError.message,
              name: uploadError.name,
            });
            throw new Error(
              `Image upload failed: ${uploadError.message || "Unknown error"}`
            );
          }

          console.log("Image uploaded successfully:", uploadData);

          // Get public URL
          const { data: urlData } = supabase.storage
            .from("profiles")
            .getPublicUrl(filePath);

          if (!urlData?.publicUrl) {
            throw new Error("Failed to get public URL for uploaded image");
          }

          imageUrl = urlData.publicUrl;
          console.log("Image URL:", imageUrl);
        } catch (uploadError) {
          console.error("Image upload process failed:", uploadError);
          throw uploadError;
        }
      }

      const profileData = {
        id: user.id,
        name: formData.name,
        age: parseInt(formData.age),
        pronoun: formData.pronoun,
        location: {
          city: formData.city,
          country: formData.country,
        },
        nationality_id: formData.nationality_id
          ? parseInt(formData.nationality_id)
          : null,
        university: formData.university || null,
        bio: formData.bio,
        image: imageUrl,
        instagram: formData.instagram
          ? formData.instagram.replace("@", "")
          : null,
      };

      console.log("Creating profile with data:", profileData);

      // First check if user exists by email
      const { data: existingUser } = await supabase
        .from("users")
        .select("*")
        .eq("email", user.email)
        .single();

      let result;
      if (existingUser) {
        // Update existing user
        console.log("Updating existing user profile:", existingUser.id);
        const { error: updateError, data: updateResult } = await supabase
          .from("users")
          .update(profileData)
          .eq("id", existingUser.id)
          .select()
          .single();

        if (updateError) {
          console.error("Profile update error:", {
            message: updateError.message,
            details: updateError.details,
            hint: updateError.hint,
            code: updateError.code,
          });
          throw new Error(`Failed to update profile: ${updateError.message}`);
        }
        result = updateResult;
      } else {
        // Insert new user
        console.log("Creating new user profile");
        const { error: insertError, data: insertResult } = await supabase
          .from("users")
          .insert({
            ...profileData,
            email: user.email,
          })
          .select()
          .single();

        if (insertError) {
          console.error("Profile creation error:", insertError);
          throw new Error(`Failed to create profile: ${insertError.message}`);
        }
        result = insertResult;
      }

      console.log("Profile saved successfully:", result);

      // Delete existing interests
      const { error: deleteError } = await supabase
        .from("user_interests")
        .delete()
        .eq("user_id", user.id);

      if (deleteError) {
        console.error("Error deleting existing interests:", deleteError);
        throw deleteError;
      }

      // Add user interests
      if (selectedInterests.length > 0) {
        console.log("Fetching interest IDs for:", selectedInterests);
        // First get interest IDs
        const { data: interestData, error: interestFetchError } = await supabase
          .from("interests")
          .select("id, name")
          .in("name", selectedInterests);

        if (interestFetchError) {
          console.error("Interest fetch error:", interestFetchError);
          throw interestFetchError;
        }

        console.log("Found interests:", interestData);

        if (interestData) {
          // Insert user interests
          const userInterests = interestData.map((interest) => ({
            user_id: user.id,
            interest_id: interest.id,
          }));

          console.log("Inserting user interests:", userInterests);

          const { error: interestError } = await supabase
            .from("user_interests")
            .insert(userInterests);

          if (interestError) {
            console.error("Interest insertion error:", interestError);
            throw interestError;
          }
        }
      }

      toast.success("Profile created successfully!");
      setStep(2);
    } catch (error: unknown) {
      console.error("Error creating profile:", error);
      const errorMessage =
        error instanceof Error ? error.message : "An unknown error occurred";
      toast.error(`Failed to create profile: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitPreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const supabase = createClientSupabaseClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!user) {
        router.push("/login");
        return;
      }

      // Create user preferences
      const { error: preferencesError } = await supabase
        .from("user_preferences")
        .insert({
          user_id: user.id,
          min_age: parseInt(preferences.minAge),
          max_age: parseInt(preferences.maxAge),
          max_distance: parseInt(preferences.maxDistance),
          preferred_pronouns: preferences.preferredPronouns,
        });

      if (preferencesError) throw preferencesError;

      toast.success("Preferences saved successfully!");
      router.push("/match");
    } catch (error) {
      console.error("Error saving preferences:", error);
      toast.error("Failed to save preferences. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-100 to-green-200 py-12">
      <div className="container max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6 md:p-8">
          {step === 1 ? (
            <>
              <h1 className="text-3xl font-bold text-gray-900 mb-6">
                Create Your Profile
              </h1>
              {Object.keys(errors).length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
                  <h3 className="text-red-800 font-medium mb-2">
                    Please fix the following errors:
                  </h3>
                  <ul className="list-disc list-inside text-red-600">
                    {Object.values(errors).map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}

              <form onSubmit={handleSubmitProfile} className="space-y-6">
                {/* Profile Picture Upload */}
                <div className="space-y-2">
                  <Label className={errors.image ? "text-red-500" : ""}>
                    Profile Picture {errors.image && "*"}
                  </Label>
                  <div className="flex items-center gap-4">
                    <div
                      className={`relative w-32 h-32 rounded-lg overflow-hidden ${
                        errors.image ? "border-2 border-red-500" : "bg-gray-100"
                      }`}
                    >
                      {imagePreview ? (
                        <Image
                          src={imagePreview}
                          alt="Profile preview"
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          No image
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        required
                        className={errors.image ? "border-red-500" : ""}
                      />
                      <p
                        className={`text-sm mt-1 ${
                          errors.image ? "text-red-500" : "text-gray-500"
                        }`}
                      >
                        {errors.image ||
                          "Max file size: 5MB. Recommended size: 800x800px"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="name"
                    className={errors.name ? "text-red-500" : ""}
                  >
                    Full Name {errors.name && "*"}
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className={errors.name ? "border-red-500" : ""}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="age"
                      className={errors.age ? "text-red-500" : ""}
                    >
                      Age {errors.age && "*"}
                    </Label>
                    <Input
                      id="age"
                      name="age"
                      type="number"
                      min="18"
                      max="100"
                      value={formData.age}
                      onChange={handleChange}
                      required
                      className={errors.age ? "border-red-500" : ""}
                    />
                    {errors.age && (
                      <p className="text-red-500 text-sm mt-1">{errors.age}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="pronoun"
                      className={errors.pronoun ? "text-red-500" : ""}
                    >
                      Pronoun {errors.pronoun && "*"}
                    </Label>
                    <Select
                      value={formData.pronoun}
                      onValueChange={handlePronounSelect}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select pronoun" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="he/him">He/Him</SelectItem>
                        <SelectItem value="she/her">She/Her</SelectItem>
                        <SelectItem value="they/them">They/Them</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="city"
                      className={errors.city ? "text-red-500" : ""}
                    >
                      City {errors.city && "*"}
                    </Label>
                    <Input
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                      className={errors.city ? "border-red-500" : ""}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="country"
                      className={errors.country ? "text-red-500" : ""}
                    >
                      Country {errors.country && "*"}
                    </Label>
                    <Input
                      id="country"
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      required
                      className={errors.country ? "border-red-500" : ""}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="nationality"
                    className={errors.nationality ? "text-red-500" : ""}
                  >
                    Nationality {errors.nationality && "*"}
                  </Label>
                  <Select
                    value={formData.nationality_id}
                    onValueChange={(value) => {
                      setFormData((prev) => ({
                        ...prev,
                        nationality_id: value,
                      }));
                      // Clear the error when a value is selected
                      if (errors.nationality) {
                        setErrors((prev) => {
                          const newErrors = { ...prev };
                          delete newErrors.nationality;
                          return newErrors;
                        });
                      }
                    }}
                  >
                    <SelectTrigger
                      className={errors.nationality ? "border-red-500" : ""}
                    >
                      <SelectValue placeholder="Select nationality" />
                    </SelectTrigger>
                    <SelectContent
                      position="popper"
                      className="z-50 max-h-[300px] overflow-y-auto"
                    >
                      {nationalities.length > 0 ? (
                        nationalities.map((nationality) => (
                          <SelectItem
                            key={nationality.id}
                            value={nationality.id.toString()}
                          >
                            {nationality.name}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="no-nationalities" disabled>
                          No nationalities available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  {errors.nationality && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.nationality}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="university">University (Optional)</Label>
                  <Input
                    id="university"
                    name="university"
                    value={formData.university}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label className={errors.interests ? "text-red-500" : ""}>
                    Adventure Interests {errors.interests && "*"}
                  </Label>
                  <div
                    className={`flex flex-wrap gap-2 ${
                      errors.interests
                        ? "border border-red-500 rounded-md p-2"
                        : ""
                    }`}
                  >
                    {interests.map((interest) => (
                      <Badge
                        key={interest}
                        variant={
                          selectedInterests.includes(interest)
                            ? "default"
                            : "secondary"
                        }
                        className="cursor-pointer"
                        onClick={() => handleInterestClick(interest)}
                      >
                        {interest}
                        {selectedInterests.includes(interest) && (
                          <X className="w-3 h-3 ml-1" />
                        )}
                      </Badge>
                    ))}
                  </div>
                  {errors.interests && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.interests}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="bio"
                    className={errors.bio ? "text-red-500" : ""}
                  >
                    Bio {errors.bio && "*"}
                  </Label>
                  <Textarea
                    id="bio"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Tell us about yourself and your adventure interests..."
                    required
                    className={errors.bio ? "border-red-500" : ""}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="instagram">Instagram Handle (Optional)</Label>
                  <Input
                    id="instagram"
                    name="instagram"
                    value={formData.instagram}
                    onChange={handleChange}
                    placeholder="@yourusername"
                  />
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Creating Profile..." : "Continue to Preferences"}
                </Button>
              </form>
            </>
          ) : (
            <>
              <h1 className="text-3xl font-bold text-gray-900 mb-6">
                Set Your Matching Preferences
              </h1>
              <p className="text-gray-600 mb-6">
                Help us find the best adventure partners for you! You can always
                update these later.
              </p>

              <form onSubmit={handleSubmitPreferences} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="minAge">Minimum Age Preference</Label>
                    <Input
                      id="minAge"
                      type="number"
                      min="18"
                      max="100"
                      value={preferences.minAge}
                      onChange={(e) =>
                        setPreferences((prev) => ({
                          ...prev,
                          minAge: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="maxAge">Maximum Age Preference</Label>
                    <Input
                      id="maxAge"
                      type="number"
                      min="18"
                      max="100"
                      value={preferences.maxAge}
                      onChange={(e) =>
                        setPreferences((prev) => ({
                          ...prev,
                          maxAge: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxDistance">Maximum Distance (km)</Label>
                  <Input
                    id="maxDistance"
                    type="number"
                    min="1"
                    max="1000"
                    value={preferences.maxDistance}
                    onChange={(e) =>
                      setPreferences((prev) => ({
                        ...prev,
                        maxDistance: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Preferred Pronouns</Label>
                  <div className="flex flex-wrap gap-2">
                    {["he/him", "she/her", "they/them"].map((pronoun) => (
                      <Badge
                        key={pronoun}
                        variant={
                          preferences.preferredPronouns.includes(pronoun)
                            ? "default"
                            : "secondary"
                        }
                        className="cursor-pointer"
                        onClick={() => {
                          setPreferences((prev) => ({
                            ...prev,
                            preferredPronouns: prev.preferredPronouns.includes(
                              pronoun
                            )
                              ? prev.preferredPronouns.filter(
                                  (p) => p !== pronoun
                                )
                              : [...prev.preferredPronouns, pronoun],
                          }));
                        }}
                      >
                        {pronoun}
                        {preferences.preferredPronouns.includes(pronoun) && (
                          <X className="w-3 h-3 ml-1" />
                        )}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => router.push("/match")}
                  >
                    Skip for Now
                  </Button>
                  <Button type="submit" className="flex-1" disabled={loading}>
                    {loading ? "Saving..." : "Save Preferences"}
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
