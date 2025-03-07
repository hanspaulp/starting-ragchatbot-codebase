"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClientSupabaseClient } from "../utils/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { AuthError } from "@supabase/supabase-js";
import { sendWelcomeEmail } from "../actions/auth";

// Version tag to confirm we're seeing the latest code
const PAGE_VERSION = "v2023-07-05-2";

// Create a component that uses useSearchParams
function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    inviteCode: "",
    name: "",
  });

  // Handle URL parameters for signup and invite code
  useEffect(() => {
    const signup = searchParams.get("signup");
    const code = searchParams.get("code");
    const email = searchParams.get("email");

    if (signup === "true") {
      setIsSignUp(true);
    }

    if (code) {
      setFormData((prev) => ({ ...prev, inviteCode: code }));
    }

    if (email) {
      setFormData((prev) => ({ ...prev, email }));
    }
  }, [searchParams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const supabase = createClientSupabaseClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        throw error;
      }

      console.log("Login successful, checking for profile...");
      // Check if the user has a profile
      const { data: profileData, error: profileError } = await supabase
        .from("users")
        .select("*")
        .eq("email", formData.email)
        .single();

      if (profileError && profileError.code !== "PGRST116") {
        console.error("Error checking profile:", profileError);
        toast.error("An error occurred while checking your profile");
      } else if (!profileData) {
        console.log("No profile found, redirecting to profile creation...");
        router.push("/profile/create");
      } else {
        console.log("Profile found, redirecting to match page...");
        router.push("/match");
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error(
        error instanceof AuthError
          ? error.message
          : "An error occurred during login"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (!formData.inviteCode) {
      toast.error("Invite code is required");
      setLoading(false);
      return;
    }

    if (!formData.name) {
      toast.error("Name is required");
      setLoading(false);
      return;
    }

    try {
      const supabase = createClientSupabaseClient();

      console.log(
        `${PAGE_VERSION} - Starting signup with code:`,
        formData.inviteCode
      );

      // IMPORTANT: Direct SQL approach to verify invite code
      // This avoids any potential issues with table names in the generated JavaScript
      const { data: inviteData, error: inviteError } = await supabase.rpc(
        "verify_invite_code",
        { code_to_check: formData.inviteCode }
      );

      // If the RPC function doesn't exist, fall back to direct query
      if (
        inviteError &&
        inviteError.message?.includes(
          'function "verify_invite_code" does not exist'
        )
      ) {
        console.log("RPC function not found, trying direct query");

        // Direct query to waitlist table
        const { data: directData, error: directError } = await supabase
          .from("waitlist")
          .select("*")
          .eq("invite_code", formData.inviteCode)
          .eq("invite_used", false)
          .single();

        if (directError || !directData) {
          console.error("Error checking waitlist:", directError);
          toast.error("Invalid or already used invite code");
          setLoading(false);
          return;
        }

        console.log("Invite verified via direct query:", directData);
      } else if (inviteError || !inviteData) {
        console.error("Error verifying invite via RPC:", inviteError);
        toast.error("Invalid or already used invite code");
        setLoading(false);
        return;
      } else {
        console.log("Invite verified via RPC:", inviteData);
      }

      // Sign up the user
      const { error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
          data: {
            name: formData.name,
          },
        },
      });

      if (error) {
        throw error;
      }

      // Mark the invite code as used - direct update to ensure correct table
      console.log(
        "Marking invite code as used in waitlist table for code:",
        formData.inviteCode
      );

      // First get the record to make sure we have the right ID
      const { data: waitlistRecord, error: recordError } = await supabase
        .from("waitlist")
        .select("id, email, invite_code")
        .eq("invite_code", formData.inviteCode)
        .single();

      if (recordError) {
        console.error("Error finding waitlist record:", recordError);
        // Continue with signup even if we can't mark it as used
      } else {
        console.log("Found waitlist record:", waitlistRecord);

        // Now update the record
        const { data: updateData, error: updateError } = await supabase
          .from("waitlist")
          .update({ invite_used: true })
          .eq("id", waitlistRecord.id)
          .select();

        if (updateError) {
          console.error("Error marking invite as used:", updateError);
        } else {
          console.log("Successfully marked invite as used:", updateData);
        }
      }

      // Send welcome email
      await sendWelcomeEmail({
        email: formData.email,
        name: formData.name,
      });

      toast.success("Check your email to verify your account!");
      setIsSignUp(false);
    } catch (error) {
      console.error(`${PAGE_VERSION} - Signup error:`, error);
      toast.error(
        error instanceof AuthError
          ? error.message
          : "An error occurred during sign up"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold">
            {isSignUp ? "Create Account" : "Welcome Back"}
          </h1>
          <p className="mt-2 text-gray-600">
            {isSignUp
              ? "Sign up to get started with AdventureMatch"
              : "Sign in to your account"}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-center">
              {isSignUp ? "Sign Up" : "Sign In"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={isSignUp ? handleSignUp : handleLogin}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>

              {isSignUp && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Enter your full name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="inviteCode">Invite Code</Label>
                    <Input
                      id="inviteCode"
                      name="inviteCode"
                      type="text"
                      placeholder="Enter your invite code"
                      required
                      value={formData.inviteCode}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                </>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading
                  ? isSignUp
                    ? "Creating Account..."
                    : "Signing In..."
                  : isSignUp
                  ? "Sign Up"
                  : "Sign In"}
              </Button>
            </form>

            <div className="mt-4 text-center">
              <button
                type="button"
                className="text-sm text-blue-600 hover:underline"
                onClick={() => setIsSignUp(!isSignUp)}
                disabled={loading}
              >
                {isSignUp
                  ? "Already have an account? Sign In"
                  : "Don't have an account? Sign Up"}
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Main component that wraps the LoginContent with Suspense
export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Loading...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
