import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const initial = readFileSync("drizzle/migrations/0000_migration.sql", "utf8");
const removal = readFileSync("drizzle/migrations/0002_manual_admin_only.sql", "utf8");

describe("Manual administrator security", () => {
  it("removes the publicly callable administrator grant function", () => {
    expect(removal).toMatch(/DROP FUNCTION IF EXISTS public\.claim_first_admin\(\)/);
  });

  it("denies authenticated accounts permission to assign roles", () => {
    expect(removal).toMatch(
      /REVOKE INSERT, UPDATE, DELETE ON public\.user_roles FROM authenticated/,
    );
    expect(removal).not.toMatch(/GRANT (?:ALL|INSERT|UPDATE|DELETE)[^;]*TO authenticated/);
  });

  it("denies anonymous accounts access to role records", () => {
    expect(removal).toMatch(/REVOKE ALL ON public\.user_roles FROM anon/);
  });

  it("enforces newsroom writes using separate protected roles", () => {
    expect(initial).toMatch(
      /policy "Admins update all"[\s\S]*?using \(public\.has_role\(auth\.uid\(\), 'admin'\)\)/,
    );
    expect(initial).toMatch(
      /policy "Admins delete all"[\s\S]*?using \(public\.has_role\(auth\.uid\(\), 'admin'\)\)/,
    );
  });
});
const hardening = readFileSync("drizzle/migrations/0003_harden_articles.sql", "utf8");
describe("Contributor editorial hardening", () => {
  it("installs the before-insert/update guard", () => {
    expect(hardening).toMatch(
      /create trigger articles_guard_editorial_fields\s+before insert or update on public\.articles\s+for each row execute function public\.articles_guard_editorial_fields\(\)/,
    );
  });
  it("resets contributor featured and publication values on insert and preserves them on update", () => {
    expect(hardening).toContain("new.featured := false;");
    expect(hardening).toContain("new.published_at := null;");
    expect(hardening).toContain("new.featured := old.featured;");
    expect(hardening).toContain("new.published_at := old.published_at;");
  });
  it("prevents authors from deleting published stories", () => {
    expect(hardening).toMatch(
      /create policy "Authors delete own"[\s\S]*for delete to authenticated\s+using \(auth\.uid\(\) = author_id and status <> 'published'\)/,
    );
  });
  it("derives contributor bylines from profiles and preserves attribution on update", () => {
    expect(hardening).toContain(
      "new.author_name := coalesce((select display_name from public.profiles where id = auth.uid()), 'Contributor');",
    );
    for (const field of ["author_name", "author_id", "slug"])
      expect(hardening).toContain(`new.${field} := old.${field};`);
  });
  it("allows administrators to keep publishing and featuring", () => {
    expect(hardening).toMatch(
      /if auth\.uid\(\) is null or public\.has_role\(auth\.uid\(\), 'admin'\) then\s+return new;/,
    );
  });
});
