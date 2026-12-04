import { describe, expect, it } from "vitest";
import { homeGridArticles, newsSearch, type ArticleSummary } from "@/lib/articles";
import { accountSearch, safeAccountRedirect } from "@/lib/account-redirect";

const article = (id: string): ArticleSummary => ({
  id,
  slug: id,
  title: id,
  summary: null,
  category: "World",
  cover_url: null,
  author_name: null,
  published_at: null,
  created_at: "2026-12-04",
});
const articles = [article("carousel"), article("grid")];
describe("Home news results", () => {
  it("excludes carousel IDs from only the default grid", () => {
    expect(homeGridArticles(articles, [article("carousel")], "", "").map((row) => row.id)).toEqual([
      "grid",
    ]);
    expect(homeGridArticles(articles, articles, "", "")).toEqual([]);
  });
  it("retains every search result", () => {
    expect(homeGridArticles(articles, articles, "news", "")).toEqual(articles);
  });
  it("retains every category result", () => {
    expect(homeGridArticles(articles, articles, "", "World")).toEqual(articles);
  });
  it("normalizes missing and empty search parameters to undefined", () => {
    expect(newsSearch({})).toEqual({ q: undefined, category: undefined });
    expect(newsSearch({ q: " ", category: "" })).toEqual({ q: undefined, category: undefined });
    expect(newsSearch({ q: " news ", category: "World" })).toEqual({
      q: "news",
      category: "World",
    });
  });
});
describe("Safe account destinations", () => {
  it("preserves an internal path with its search and hash", () => {
    expect(safeAccountRedirect("/write?draft=1#body")).toBe("/write?draft=1#body");
    expect(accountSearch({ redirect: "/admin" })).toEqual({ redirect: "/admin" });
  });
  it.each([
    undefined,
    "",
    "https://example.com",
    "//example.com",
    "/https://example.com",
    "/\\example.com",
    "/\n/example.com",
  ])("rejects unsafe return path %s", (path) => {
    expect(safeAccountRedirect(path)).toBe("/my-articles");
  });
});
