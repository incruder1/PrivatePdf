import { Suspense } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import SignInForm from "./SignInForm";

export const metadata = {
  title: "Sign in — DocZip",
  description: "Sign in to your DocZip workspace.",
};

export default function SignInPage() {
  return (
    <div>
      <Nav />
      <main className="mx-auto flex w-full max-w-md flex-col px-4 py-20 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          Sign in to DocZip
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Enter your email — we&apos;ll send you a one-time link. No password
          to remember, no third-party SSO trackers.
        </p>
        <Suspense fallback={null}>
          <SignInForm />
        </Suspense>
        <p className="mt-8 text-xs text-[var(--muted-2)]">
          By signing in you agree to our{" "}
          <a href="/terms" className="underline">
            terms
          </a>{" "}
          and{" "}
          <a href="/privacy" className="underline">
            privacy policy
          </a>
          .
        </p>
      </main>
      <Footer />
    </div>
  );
}
