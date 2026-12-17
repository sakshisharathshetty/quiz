"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  signInWithEmail,
  signUpWithEmail,
  signInWithGoogle,
  getAuthErrorMessage,
} from "@/lib/auth";

// Shared form used by both /login and /signup.
export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/quiz-creator";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isSignup = mode === "signup";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (isSignup) {
      if (password.length < 8) return setError("Password should be at least 8 characters.");
      if (password !== confirm) return setError("Both passwords should match.");
    }

    setBusy(true);
    try {
      if (isSignup) await signUpWithEmail(name, email, password);
      else await signInWithEmail(email, password);
      router.replace(next);
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setBusy(true);
    try {
      await signInWithGoogle();
      router.replace(next);
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const input = "w-full rounded border border-gray-300 p-2.5 focus:border-indigo-500 focus:outline-none";

  return (
    <div className="mx-auto mt-16 max-w-sm rounded-xl border bg-white p-8 shadow-sm">
      <h1 className="mb-6 text-2xl font-bold">{isSignup ? "Create account" : "Welcome back"}</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        {isSignup && (
          <input className={input} placeholder="Name" value={name}
            onChange={(e) => setName(e.target.value)} />
        )}
        <input className={input} type="email" placeholder="Email" required value={email}
          onChange={(e) => setEmail(e.target.value)} />
        <input className={input} type="password" placeholder="Password" required value={password}
          onChange={(e) => setPassword(e.target.value)} />
        {isSignup && (
          <input className={input} type="password" placeholder="Confirm password" required
            value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        )}

        {error && <p className="rounded bg-red-50 p-2 text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={busy}
          className="rounded bg-indigo-600 p-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
          {busy ? "Please wait..." : isSignup ? "Sign up" : "Log in"}
        </button>
      </form>

      <div className="my-4 text-center text-sm text-gray-400">or</div>

      <button onClick={handleGoogle} disabled={busy}
        className="w-full rounded border border-gray-300 p-2.5 font-medium hover:bg-gray-50 disabled:opacity-60">
        Continue with Google
      </button>

      <p className="mt-6 text-center text-sm text-gray-600">
        {isSignup ? (
          <>Already have an account? <Link href="/login" className="text-indigo-600">Log in</Link></>
        ) : (
          <>New here? <Link href="/signup" className="text-indigo-600">Create an account</Link></>
        )}
      </p>
    </div>
  );
}
