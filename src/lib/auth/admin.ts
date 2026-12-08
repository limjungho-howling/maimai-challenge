const SITE_ADMIN_DISCORD_HANDLE = "howlingsoul";

export interface AdminCandidate {
  discordUsername?: string | null;
  discordUserId?: string | null;
}

/** The single site admin: catalog bookmarklet and team event management. */
export function isSiteAdmin(candidate: AdminCandidate | null | undefined): boolean {
  return (
    candidate?.discordUsername === SITE_ADMIN_DISCORD_HANDLE ||
    candidate?.discordUserId === SITE_ADMIN_DISCORD_HANDLE
  );
}
