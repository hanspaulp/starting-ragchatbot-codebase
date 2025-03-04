"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { addToWaitlist } from "./actions/waitlist";
import { createClientSupabaseClient } from "./utils/supabase/client";

const LandingPage = () => {
  const [isLoading, setIsLoading] = useState(false);

  // Keep the redirect fix logic, but hidden from UI
  useEffect(() => {
    // Silent check for redirects
    const checkAndFixRedirects = async () => {
      try {
        // Check auth state but don't display UI for it
        const supabase = createClientSupabaseClient();
        const { data } = await supabase.auth.getSession();

        // Log for debugging purposes only
        console.log("Auth session:", data.session ? "Active" : "None");
        console.log("Current path:", window.location.pathname);
      } catch (err) {
        console.error("Auth check error:", err);
      }
    };

    checkAndFixRedirects();
  }, []);

  const handleWaitlistSubmit = async (formData: FormData) => {
    setIsLoading(true);

    try {
      const email = formData.get("email") as string;
      const result = await addToWaitlist(email);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("You're on the list! Check your email for confirmation.");
      if (result.warning) {
        toast.warning(result.warning);
      }

      // Reset the form
      const form = document.querySelector("form") as HTMLFormElement;
      form?.reset();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-gray-50">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight">
            Join the Waitlist
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Be among the first to experience our platform. Sign up now for early
            access.
          </p>
        </div>

        <form action={handleWaitlistSubmit} className="mt-8 space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="Enter your email address"
                disabled={isLoading}
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Joining..." : "Join Waitlist"}
          </Button>
        </form>
      </div>
    </main>
  );
};

export default LandingPage;
