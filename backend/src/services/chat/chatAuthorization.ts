export type ChatRole = "STAFF" | "ADMIN";
export type ChatClientChannel = "WEB" | "MOBILE";

export function canAccessStaffChat(
  role: ChatRole,
  channel: ChatClientChannel,
): boolean {
  return role === "ADMIN" || channel === "MOBILE";
}
