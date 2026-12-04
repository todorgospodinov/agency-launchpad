import { createFileRoute } from "@tanstack/react-router";
import { AccountForm } from "@/components/auth/AccountForm";
import { accountSearch } from "@/lib/account-redirect";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/register")({
  validateSearch: accountSearch,
  head: () => pageHead("Create an account", "Join Real News Agency as a contributor."),
  component: Account,
});
function Account() {
  const { redirect } = Route.useSearch();
  return <AccountForm mode="register" redirect={redirect} />;
}
