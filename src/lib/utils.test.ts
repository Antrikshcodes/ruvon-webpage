import { describe, expect, it, vi } from "vitest";
import { isAllowedAdmin, isAuthorizedAdmin, sanitizeText } from "./utils";
import { services, projects } from "./data";

describe("RUVON access rules", () => {
  it("allows only explicitly allowlisted email addresses", () => {
    expect(isAllowedAdmin("ceo@ruvonstudio.tech", "ceo@ruvonstudio.tech,cto@ruvonstudio.tech")).toBe(true);
    expect(isAllowedAdmin("visitor@example.com", "ceo@ruvonstudio.tech")).toBe(false);
    expect(isAllowedAdmin(undefined, "ceo@ruvonstudio.tech")).toBe(false);
  });
  it("requires both allowlisted email and trusted admin app metadata", () => {
    vi.stubEnv("ADMIN_EMAILS", "ceo@ruvonstudio.tech,cto@ruvonstudio.tech");
    expect(isAuthorizedAdmin({ email: "ceo@ruvonstudio.tech", app_metadata: { role: "admin" } })).toBe(true);
    expect(isAuthorizedAdmin({ email: "ceo@ruvonstudio.tech", app_metadata: {} })).toBe(false);
    expect(isAuthorizedAdmin({ email: "visitor@example.com", app_metadata: { role: "admin" } })).toBe(false);
    vi.unstubAllEnvs();
  });
  it("trims and bounds user-provided text", () => {
    expect(sanitizeText("  hello  ", 5)).toBe("hello");
    expect(sanitizeText("abcdef", 3)).toBe("abc");
    expect(sanitizeText(null, 10)).toBe("");
  });
});

describe("published studio content", () => {
  it("has exactly the eight specified service divisions", () => {
    expect(services).toHaveLength(8);
    expect(new Set(services.map((service) => service.slug)).size).toBe(8);
  });
  it("labels every portfolio item as personal or experimental", () => {
    expect(projects).toHaveLength(4);
    expect(projects.every((project) => /personal|experimental/i.test(project.type))).toBe(true);
  });
});
