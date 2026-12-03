import type { MetadataRoute } from "next";
import { services } from "@/lib/data";
import { getPublicContent } from "@/lib/public-content";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> { const base = process.env.NEXT_PUBLIC_SITE_URL || "https://ruvonstudio.tech"; const serviceItems = await getPublicContent("services", services); const routes = ["", "/about", "/services", "/work", "/contact", "/privacy", "/terms", "/cookies", "/refunds", ...serviceItems.map(({ slug }) => `/services/${slug}`)]; return routes.map((route) => ({ url: `${base}${route}`, lastModified: new Date("2026-12-03"), changeFrequency: route === "" ? "weekly" : "monthly", priority: route === "" ? 1 : route.startsWith("/services/") ? .75 : .65 })); }
