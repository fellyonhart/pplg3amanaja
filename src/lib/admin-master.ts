export const MASTER_ADMIN_EMAIL = "xfeyadminklg3@pplg3.local";

export function isMasterAdminEmail(email: string | null | undefined) {
  return email?.trim().toLowerCase() === MASTER_ADMIN_EMAIL;
}
