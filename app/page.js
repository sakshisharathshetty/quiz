"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <main className="mx-auto max-w-3xl px-6 py-20 text-center">
      <h1 className="text-5xl font-bold text-indigo-600">Think More</h1>
      <p className="mt-4 text-lg text-gray-600">
        Write your own quiz questions, keep them in one place, and test yourself anytime.
      </p>
      <div className="mt-8 flex justify-center gap-4">
        {user ? (
          <>
            <Link href="/quiz-creator" className="rounded bg-indigo-600 px-5 py-3 text-white hover:bg-indigo-700">
              My Questions
            </Link>
            <Link href="/quiz" className="rounded border border-indigo-600 px-5 py-3 text-indigo-600 hover:bg-indigo-50">
              Play Quiz
            </Link>
          </>
        ) : (
          <>
            <Link href="/signup" className="rounded bg-indigo-600 px-5 py-3 text-white hover:bg-indigo-700">
              Get started
            </Link>
            <Link href="/login" className="rounded border border-indigo-600 px-5 py-3 text-indigo-600 hover:bg-indigo-50">
              Log in
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
