import { isSiteAdmin } from "@/lib/auth/admin";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Whether the logged-in user of the current request is the site admin. */
export async function getIsSiteAdmin(): Promise<boolean> {
  if (!hasSupabasePublicEnv()) {
    return false;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return false;
  }

  // RLS lets a user read exactly their own profile row.
  const { data: profile } = await supabase
    .from("profiles")
    .select("discord_user_id, discord_username")
    .eq("id", user.id)
    .maybeSingle();

  return isSiteAdmin({
    discordUserId:
      typeof profile?.discord_user_id === "string" ? profile.discord_user_id : null,
    discordUsername:
      typeof profile?.discord_username === "string" ? profile.discord_username : null,
  });
}
