export function safeAccountRedirect(value: unknown): string {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("://") ||
    value.includes("\\") ||
    Array.from(value).some(
      (character) => character.charCodeAt(0) <= 32 || character.charCodeAt(0) === 127,
    )
  )
    return "/my-articles";
  return value;
}

export function accountSearch(search: Record<string, unknown>): { redirect?: string | undefined } {
  return {
    redirect:
      typeof search["redirect"] === "string" ? safeAccountRedirect(search["redirect"]) : undefined,
  };
}
