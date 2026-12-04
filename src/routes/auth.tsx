import { createFileRoute } from "@tanstack/react-router";
import { AccountForm } from "@/components/auth/AccountForm";
import { accountSearch } from "@/lib/account-redirect";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/auth")({
  validateSearch: accountSearch,
  head: () => pageHead("Account sign-in", "Sign in to your Real News Agency account."),
  component: Account,
});
function Account() {
  const { redirect } = Route.useSearch();
  return <AccountForm mode="login" redirect={redirect} />;
}
