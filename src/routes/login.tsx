import { createFileRoute } from "@tanstack/react-router";
import { AccountForm } from "@/components/auth/AccountForm";
import { accountSearch } from "@/lib/account-redirect";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/login")({
  validateSearch: accountSearch,
  head: () => pageHead("Welcome back", "Access your stories and profile at Real News Agency."),
  component: Account,
});
function Account() {
  const { redirect } = Route.useSearch();
  return <AccountForm mode="login" redirect={redirect} />;
}
