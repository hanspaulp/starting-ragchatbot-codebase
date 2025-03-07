"use server";

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { sendEmail } from "../utils/email";
import { Database } from "../types/supabase";
import { CookieOptions } from "@supabase/ssr";

// Types for auth actions
interface AuthResponse {
  success: boolean;
  error?: string;
}

interface VerificationData {
  email: string;
  verificationUrl: string;
}

interface WelcomeData {
  email: string;
  name: string;
}

// Create server-side Supabase client
const createServerSupabaseClient = () => {
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        async get(name: string) {
          const cookiesObj = await cookies();
          return cookiesObj.get(name)?.value;
        },
        async set(name: string, value: string, options: CookieOptions) {
          const cookiesObj = await cookies();
          cookiesObj.set({
            name,
            value,
            ...options,
          });
        },
        async remove(name: string, options: CookieOptions) {
          const cookiesObj = await cookies();
          cookiesObj.delete({
            name,
            ...options,
          });
        },
      },
    }
  );
};

// Send verification email
export async function sendVerificationEmail({
  email,
  verificationUrl,
}: VerificationData): Promise<AuthResponse> {
  try {
    const result = await sendEmail({
      to: email,
      template: "verify_email",
      data: { verificationUrl },
    });

    if (result.error) {
      throw new Error(result.error);
    }

    return { success: true };
  } catch (error) {
    console.error("Failed to send verification email:", error);
    return {
      success: false,
      error: "Failed to send verification email. Please try again.",
    };
  }
}

// Send welcome email after verification
export async function sendWelcomeEmail({
  email,
  name,
}: WelcomeData): Promise<AuthResponse> {
  try {
    const result = await sendEmail({
      to: email,
      template: "welcome_verified",
      data: { name },
    });

    if (result.error) {
      throw new Error(result.error);
    }

    return { success: true };
  } catch (error) {
    console.error("Failed to send welcome email:", error);
    return {
      success: false,
      error: "Failed to send welcome email. Please try again.",
    };
  }
}

// Handle email verification
export async function handleEmailVerification(
  token: string
): Promise<AuthResponse> {
  const supabase = createServerSupabaseClient();

  try {
    const { error: verifyError } = await supabase.auth.verifyOtp({
      token_hash: token,
      type: "email",
    });

    if (verifyError) {
      throw verifyError;
    }

    // Get user details after verification
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      throw userError || new Error("User not found");
    }

    // Send welcome email
    await sendWelcomeEmail({
      email: user.email!,
      name: user.user_metadata?.full_name || "Adventurer",
    });

    return { success: true };
  } catch (error) {
    console.error("Email verification failed:", error);
    return {
      success: false,
      error: "Email verification failed. Please try again or contact support.",
    };
  }
}
