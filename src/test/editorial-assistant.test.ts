import { afterEach, describe, expect, it, vi } from "vitest";
import { assertEditorialAdmin, editorialInput } from "@/lib/editorial-assistant";

describe("Admin editorial assistant", () => {
  it("allows a verified administrator", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: null });
    await expect(assertEditorialAdmin({ rpc }, "admin-id")).resolves.toBeUndefined();
    expect(rpc).toHaveBeenCalledWith("has_role", { _user_id: "admin-id", _role: "admin" });
  });
  it("denies an ordinary signed-in user", async () => {
    await expect(
      assertEditorialAdmin(
        { rpc: vi.fn().mockResolvedValue({ data: false, error: null }) },
        "user-id",
      ),
    ).rejects.toThrow("Administrator access is required.");
  });
  it("fails closed when role verification fails", async () => {
    await expect(
      assertEditorialAdmin(
        { rpc: vi.fn().mockResolvedValue({ data: true, error: new Error("unavailable") }) },
        "user-id",
      ),
    ).rejects.toThrow();
  });
  it("supports both writing and review", () => {
    expect(editorialInput.parse({ task: "draft", text: "Source notes" }).task).toBe("draft");
    expect(editorialInput.parse({ task: "review", text: "Story to review" }).task).toBe("review");
    expect(editorialInput.safeParse({ task: "publish", text: "Story" }).success).toBe(false);
  });
});
vi.mock("@supabase/supabase-js", () => ({
  createClient: vi.fn(() => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: { id: "admin-id" } }, error: null }),
    },
    rpc: vi.fn().mockResolvedValue({ data: true, error: null }),
  })),
}));
vi.mock("@/lib/ai/responses.server.ts", () => ({ createResponsesCall: vi.fn() }));
import { handleEditorialAssistant } from "@/lib/editorial-assistant.server";

afterEach(() => vi.unstubAllEnvs());
it("returns 503 only for an assistant request when the server AI key is missing", async () => {
  vi.stubEnv("SUPABASE_URL", "https://backend.example.com");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "test-public-key");
  vi.stubEnv("LOVABLE_API_KEY", "");
  const response = await handleEditorialAssistant(
    new Request("https://agency.example.com/api/editorial-assistant", {
      method: "POST",
      headers: { Authorization: "Bearer test-token", "Content-Type": "application/json" },
      body: JSON.stringify({ task: "review", text: "Story for review" }),
    }),
  );
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({
    message: "The AI assistant is not configured on the server",
  });
});
