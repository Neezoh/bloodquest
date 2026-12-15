// A small marker cookie that says "this browser's signed-in account is an admin", so the donor pages can
// send admins to the admin area without asking the database on every page. It is only a routing hint:
// it holds the user id, grants nothing, and /admin and all admin data are checked by the database.
export const ADMIN_FLAG = "bq_admin";

export function setAdminFlag(userId: string) {
  document.cookie = `${ADMIN_FLAG}=${userId}; path=/; max-age=2592000; SameSite=Lax; Secure`;
}

export function clearAdminFlag() {
  document.cookie = `${ADMIN_FLAG}=; path=/; max-age=0; SameSite=Lax; Secure`;
}
