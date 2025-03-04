"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClientSupabaseClient } from "../utils/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { AuthError } from "@supabase/supabase-js";
import { sendWelcomeEmail } from "../actions/auth";

export default function LoginPage() {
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
      setFormData((prev) => ({
        ...prev,
        inviteCode: code,
      }));
    }

    if (email) {
      setFormData((prev) => ({
        ...prev,
        email: email,
      }));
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
    const supabase = createClientSupabaseClient();
    try {
      setLoading(true);

      // 1. Attempt login
      const { error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (error) throw error;

      // 2. Wait for session to be fully established
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user?.id) {
        throw new Error("Session not established");
      }

      // 3. Check for existing profile
      const { data: profile } = await supabase
        .from("users")
        .select("*")
        .eq("id", session.user.id)
        .single();

      // 4. Show success message
      toast.success("Logged in successfully!");

      // 5. Use Next.js router with replace to prevent back navigation
      if (!profile) {
        console.log("No profile found, redirecting to profile creation...");
        await router.replace("/profile/create");
      } else {
        console.log("Profile found, redirecting to match page...");
        await router.replace("/match");
      }

      // 6. Force a router refresh after navigation
      router.refresh();
    } catch (error) {
      console.error("Login error:", error);
      toast.error((error as AuthError).message || "Failed to login");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClientSupabaseClient();
    try {
      setLoading(true);

      // First verify invite code
      const { data: inviteData, error: inviteError } = await supabase
        .from("waitlist")
        .select()
        .eq("email", formData.email)
        .eq("invite_code", formData.inviteCode)
        .eq("invite_used", false)
        .single();

      if (inviteError || !inviteData) {
        throw new Error("Invalid invite code");
      }

      // Sign up - email is already verified via invite code
      const { error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.name || "Adventurer",
          },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (signUpError?.message?.toLowerCase().includes("already registered")) {
        toast.error("This email is already registered. Please login instead.");
        setIsSignUp(false);
        return;
      }

      if (signUpError) throw signUpError;

      // Mark invite as used
      await supabase
        .from("waitlist")
        .update({ invite_used: true })
        .eq("id", inviteData.id);

      // Send welcome email directly since email is already verified
      await sendWelcomeEmail({
        email: formData.email,
        name: formData.name || "Adventurer",
      });

      toast.success("Account created successfully! You can now log in.");
      setIsSignUp(false); // Switch back to login form
    } catch (error) {
      const authError = error as AuthError;
      console.error("Signup error:", authError);
      toast.error(authError.message || "Failed to sign up");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">
            {isSignUp ? "Create Account" : "Welcome Back"}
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
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="inviteCode">Invite Code</Label>
                <Input
                  id="inviteCode"
                  name="inviteCode"
                  type="text"
                  value={formData.inviteCode}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            <div className="flex gap-4">
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading ? "Loading..." : isSignUp ? "Sign Up" : "Login"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setIsSignUp(!isSignUp)}
                disabled={loading}
              >
                {isSignUp ? "Back to Login" : "Create Account"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
