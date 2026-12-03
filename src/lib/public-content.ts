import { createSupabaseAdminClient } from "@/lib/supabase/admin";
function isRecord(value: unknown): value is Record<string, unknown> { return Boolean(value && typeof value === "object" && !Array.isArray(value)); }
function validContent(key: string, value: unknown): boolean {
  if (!Array.isArray(value)) return false;
  if (key === "services") return value.every((item) => isRecord(item) && ["slug", "number", "title", "intro"].every((field) => typeof item[field] === "string") && Array.isArray(item.items) && item.items.every((entry) => typeof entry === "string"));
  if (key === "projects") return value.every((item) => isRecord(item) && ["title", "type", "url", "description"].every((field) => typeof item[field] === "string") && /personal|experimental/i.test(item.type as string) && /^https:\/\//.test(item.url as string));
  if (key === "faqs") return value.every((item) => isRecord(item) && typeof item.q === "string" && typeof item.a === "string");
  if (key === "team") return value.every((item) => isRecord(item) && typeof item.name === "string" && typeof item.role === "string");
  return false;
}
export async function getPublicContent<T>(key: string, fallback: T): Promise<T> { const admin = createSupabaseAdminClient(); if (!admin) return fallback; try { const { data } = await admin.from("site_content").select("value").eq("key", key).maybeSingle(); if (!data?.value) return fallback; const parsed: unknown = JSON.parse(data.value); return validContent(key, parsed) ? parsed as T : fallback; } catch { return fallback; } }
