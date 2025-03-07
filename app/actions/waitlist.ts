"use server";

import createServerSupabaseClient from "../utils/supabase/server";
import { sendEmail } from "../utils/email";

export async function addToWaitlist(email: string) {
  if (!email || !email.includes("@")) {
    return { error: "Please provide a valid email address." };
  }

  try {
    // Create Supabase client
    const supabase = await createServerSupabaseClient();

    // Try to insert into waitlist table
    const { error: dbError } = await supabase.from("waitlist").insert([
      {
        email,
        invite_sent: false,
        invite_used: false,
      },
    ]);

    if (dbError) {
      console.error("Database error while adding to waitlist:", dbError);

      if (
        dbError.code === "23505" ||
        dbError.message.includes("waitlist_email_key")
      ) {
        return {
          error:
            "This email is already on our waitlist! We'll notify you when your invite is ready.",
        };
      }

      return { error: `Database error: ${dbError.message}` };
    }

    // Try to send welcome email
    try {
      const { error: emailError } = await sendEmail({
        to: email,
        template: "waitlist_welcome",
      });

      if (emailError) {
        console.error("Failed to send welcome email:", emailError);
        return {
          success: true,
          warning:
            "You've been added to the waitlist, but we couldn't send the confirmation email. Please check your spam folder or contact support.",
        };
      }
    } catch (emailErr) {
      console.error("Email service error:", emailErr);
      // Continue even if email fails - user is already in the database
      return {
        success: true,
        warning:
          "You've been added to the waitlist, but we couldn't send the confirmation email. Please check your spam folder or contact support.",
      };
    }

    return { success: true };
  } catch (error) {
    console.error("Waitlist action unexpected error:", error);
    return { error: "Failed to join waitlist. Please try again later." };
  }
}
