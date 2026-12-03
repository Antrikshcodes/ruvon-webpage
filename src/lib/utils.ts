export function isAllowedAdmin(email: string | undefined, allowlist = process.env.ADMIN_EMAILS ?? "") {
  if (!email) return false;
  return allowlist.split(",").map((value) => value.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase());
}

export function isAuthorizedAdmin(user: { email?: string; app_metadata?: Record<string, unknown> } | null | undefined) {
  return Boolean(user && isAllowedAdmin(user.email) && user.app_metadata?.role === "admin");
}

export function sanitizeText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}
