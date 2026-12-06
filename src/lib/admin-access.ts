import { ADMIN_RESOURCES } from "@/lib/admin-resources";

export const DELEGABLE_ADMIN_RESOURCE_SLUGS = ADMIN_RESOURCES
  .filter((resource) => resource.slug !== "akun")
  .map((resource) => resource.slug);

export interface AdminIdentity {
  isMasterAdmin?: boolean;
  adminAccess?: boolean;
  permissions?: readonly string[] | null;
}

export function isMasterAdmin(user: AdminIdentity) {
  return user.isMasterAdmin === true;
}

export function canAccessAdminResource(user: AdminIdentity, resource: string) {
  if (isMasterAdmin(user)) return true;
  return (
    resource !== "akun" &&
    user.adminAccess === true &&
    DELEGABLE_ADMIN_RESOURCE_SLUGS.includes(resource) &&
    user.permissions?.includes(resource) === true
  );
}

export function getAccessibleAdminResources(user: AdminIdentity) {
  return ADMIN_RESOURCES.filter((resource) => canAccessAdminResource(user, resource.slug));
}

export function hasAdminDashboardAccess(user: AdminIdentity) {
  return getAccessibleAdminResources(user).length > 0;
}
