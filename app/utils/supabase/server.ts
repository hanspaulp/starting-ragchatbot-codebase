import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { Database } from "../../types/supabase";
import { ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";

export default async function createServerSupabaseClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: Partial<ResponseCookie>) {
          try {
            cookieStore.set({
              name,
              value,
              ...options,
            });
          } catch (error) {
            // In some server action contexts, cookie setting might fail
            console.error("Failed to set cookie:", error);
          }
        },
        remove(name: string, options: Partial<ResponseCookie>) {
          try {
            cookieStore.delete({
              name,
              ...options,
            });
          } catch (error) {
            // In some server action contexts, cookie deletion might fail
            console.error("Failed to remove cookie:", error);
          }
        },
      },
    }
  );
}
