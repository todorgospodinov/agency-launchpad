import { useState, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { AuthShell, Field, Notice, SubmitButton } from "./AuthShell";
import { safeAccountRedirect } from "@/lib/account-redirect";
import { Button } from "@/components/ui/button";
export function AccountForm({
  mode,
  redirect,
}: {
  mode: "login" | "register" | "forgot";
  redirect?: string | undefined;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();
  const destination = safeAccountRedirect(redirect);
  useEffect(() => {
    if (user && mode !== "forgot") navigate({ href: destination });
  }, [user, mode, navigate, destination]);
  async function continueWithGoogle() {
    setError("");
    setBusy(true);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin },
      });
      if (oauthError) throw oauthError;
    } catch {
      setError(
        "Google sign-in is unavailable. Please try again or sign in with your email and password.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthShell
      title={
        mode === "register"
          ? "Join Real News"
          : mode === "forgot"
            ? "Reset your password"
            : "Welcome back"
      }
      footer={
        mode === "register" ? (
          <Link to="/login" search={{ redirect: redirect ? destination : undefined }}>
            Already registered? Sign in
          </Link>
        ) : (
          <Link to="/register" search={{ redirect: redirect ? destination : undefined }}>
            Create an account
          </Link>
        )
      }
    >
      {error && <Notice>{error}</Notice>}
      {message && <Notice tone="success">{message}</Notice>}
      <form
        className="mt-4 space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            if (mode === "register") {
              const { error: err } = await supabase.auth.signUp({
                email,
                password,
                options: { emailRedirectTo: window.location.origin, data: { display_name: name } },
              });
              if (err) throw err;
              setMessage("Check your email to confirm your account before signing in.");
            } else if (mode === "forgot") {
              const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/reset-password`,
              });
              if (err) throw err;
              setMessage("Check your email for a password reset link.");
            } else {
              const { error: err } = await supabase.auth.signInWithPassword({ email, password });
              if (err) throw err;
              navigate({ href: destination });
            }
          } catch (e) {
            setError(e instanceof Error ? e.message : "Please try again.");
          } finally {
            setBusy(false);
          }
        }}
      >
        {mode === "register" && (
          <Field
            label="Display name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={80}
          />
        )}
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        {mode !== "forgot" && (
          <Field
            label="Password"
            type="password"
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
        )}
        <SubmitButton disabled={busy}>
          {busy
            ? "Please wait…"
            : mode === "register"
              ? "Create account"
              : mode === "forgot"
                ? "Send reset link"
                : "Sign in"}
        </SubmitButton>
      </form>
      {mode === "login" && (
        <Link to="/forgot-password" className="mt-4 block text-sm underline">
          Forgot password?
        </Link>
      )}
      {mode !== "forgot" && (
        <div className="mt-6 space-y-3 border-t pt-6">
          <Button variant="outline" className="w-full" disabled={busy} onClick={continueWithGoogle}>
            Continue with Google
          </Button>
        </div>
      )}
    </AuthShell>
  );
}
