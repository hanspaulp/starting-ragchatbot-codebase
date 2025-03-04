import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
dotenv.config({ path: ".env.local" });

async function sendBulkInvites() {
  // Initialize Supabase client
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  try {
    // Get all users who haven't received invites
    const { data: pendingUsers, error: fetchError } = await supabase
      .from("waitlist")
      .select("*")
      .eq("invite_sent", false); // Only check if invite hasn't been sent

    if (fetchError) throw fetchError;

    console.log(`Found ${pendingUsers?.length} pending invites to send`);

    // Send invites to each user
    for (const user of pendingUsers || []) {
      try {
        console.log(`\nProcessing ${user.email}...`);
        console.log("Current state:", {
          email: user.email,
          invite_code: user.invite_code,
          invite_sent: user.invite_sent,
          invite_sent_at: user.invite_sent_at,
          invite_expires_at: user.invite_expires_at,
          invite_used: user.invite_used,
        });

        const response = await fetch(
          "https://niiaqzqvypsnircuymfn.supabase.co/functions/v1/generate-invite",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({ email: user.email }),
          }
        );

        const result = await response.json();

        if (result.error) {
          throw new Error(result.error);
        }

        // Verify the update
        const { data: updated, error: verifyError } = await supabase
          .from("waitlist")
          .select("*")
          .eq("email", user.email)
          .single();

        if (verifyError) {
          console.error(
            `Failed to verify update for ${user.email}:`,
            verifyError
          );
        } else {
          console.log("Updated state:", {
            email: updated.email,
            invite_code: updated.invite_code,
            invite_sent: updated.invite_sent,
            invite_sent_at: updated.invite_sent_at,
            invite_expires_at: updated.invite_expires_at,
            invite_used: updated.invite_used,
          });
        }

        console.log(`✓ Processed ${user.email}:`, result);

        // Add a small delay between invites
        await new Promise((resolve) => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`✗ Failed to process ${user.email}:`, error);
      }
    }

    console.log("\nFinished sending invites!");
  } catch (error) {
    console.error("Error:", error);
  }
}

sendBulkInvites();
