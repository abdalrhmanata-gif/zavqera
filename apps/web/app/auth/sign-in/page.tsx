import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "../../../components/auth-form";
import { LocalizedText } from "../../../components/localized-text";
import { safeNextPath } from "../../../lib/auth/redirect.mjs";
import { googleSignInEnabled } from "../../../lib/auth/providers";

export const metadata: Metadata = {
  title: { absolute: "Sign in · Zavqera" },
  description: "Sign in to your ZAVQERA workspace.",
  alternates: { canonical: "https://zavqera.com/auth/sign-in" },
};

// Name the destination instead of dropping the visitor on an unexplained form.
// The header links every workspace area for a signed-out visitor too, each
// carrying ?next=, so this line tells them what signing in will open.
const DESTINATIONS: Record<string, string> = {
  "/app": "Sign in to open your workspace.",
  "/app/business": "Sign in to open the business workspace.",
  "/app/missions/new": "Sign in to start a new mission.",
  "/app/opportunities": "Sign in to open Opportunity Intelligence.",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams?: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const next = params?.next ? safeNextPath(params.next) : null;
  const destination = next
    ? DESTINATIONS[next] ?? (next.startsWith("/app/start?") ? "Sign in to save your plan." : undefined)
    : undefined;
  // Someone sent here by ChatGPT or Claude has usually never seen ZAVQERA:
  // "Welcome back" and a bare sign-in form told them they were in the wrong place.
  const connecting = Boolean(next?.startsWith("/oauth/consent?"));
  const google = await googleSignInEnabled();
  // The way back to sign-up keeps the destination: a plan someone pressed
  // "Save" on used to be dropped by this link.
  const signUpHref = next ? `/auth/sign-up?next=${encodeURIComponent(next)}` : "/auth/sign-up";

  return <div className="container"><div className="form">
    <p className="eyebrow"><LocalizedText en={connecting ? "Connect an AI assistant" : "Welcome back"} /></p>
    <h1 className="detail-title">{connecting ? <LocalizedText en="Sign in or create a free account." /> : <LocalizedText en="Sign in." />}</h1>
    <p className="detail-intent">
      {connecting
        ? google
          ? <LocalizedText en="Your assistant is waiting for this step. “Continue with Google” does it in one press, also if you are new here." />
          : <LocalizedText en="Your assistant is waiting for this step. New here? Create a free account below." />
        : <LocalizedText en={destination ?? "Open your checklists and see what is due."} />}
    </p>
    <Suspense fallback={<p><LocalizedText en="Loading sign-in…" /></p>}><AuthForm mode="sign-in" google={google} /></Suspense>
    {connecting && <p className="action-hint"><LocalizedText en="The request from your assistant lasts 10 minutes. If it runs out, press Connect there again: your account is kept." /></p>}
    <p><Link href="/auth/forgot-password"><LocalizedText en="Forgot your password?" /></Link></p>
    <p>
      <LocalizedText en="Need an account?" />{" "}
      <Link href={signUpHref} prefetch={false}><LocalizedText en="Create one" /></Link>
    </p>
  </div></div>;
}
