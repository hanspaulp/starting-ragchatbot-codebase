// This runs on Supabase Edge Functions
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sendEmail } from "./email.ts";

serve(async (req) => {
  console.log("Starting generate-invite function");

  // Use service role key for database access
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", // Changed to use service role key
    {
      auth: {
        persistSession: false,
      },
    }
  );

  try {
    const { email } = await req.json();
    if (!email) {
      throw new Error("Email is required");
    }
    console.log("Processing invite for email:", email);

    // First check if user exists
    const { data: user, error: fetchError } = await supabase
      .from("waitlist")
      .select("*")
      .eq("email", email)
      .single();

    if (fetchError) {
      console.error("Error fetching user:", fetchError);
      throw fetchError;
    }
    console.log("Current user state:", user);

    // Generate invite code
    const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 14); // 14 days from now

    const updateData = {
      invite_code: inviteCode,
      invite_sent: true,
      invite_sent_at: new Date().toISOString(),
      invite_expires_at: expiresAt.toISOString(),
      invite_used: false, // Explicitly set to false when generating new invite
    };

    console.log("Updating waitlist entry with:", updateData);

    // Update waitlist entry first
    const { data: updated, error: dbError } = await supabase
      .from("waitlist")
      .update(updateData)
      .eq("email", email)
      .select()
      .single();

    if (dbError) {
      console.error("Database error:", dbError);
      throw dbError;
    }
    console.log("Updated user state:", updated);

    // Send invite email
    const { error: emailError } = await sendEmail({
      to: email,
      template: "invite_code",
      data: {
        inviteCode,
        email,
      },
    });

    if (emailError) {
      console.error("Email error:", emailError);
      throw emailError;
    }
    console.log("Email sent successfully");

    return new Response(
      JSON.stringify({
        message: "Invite sent successfully",
        inviteCode,
        updated,
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in generate-invite:", error);
    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
});
