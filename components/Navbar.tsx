"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <nav className="flex h-16 items-center justify-between border-b bg-white px-6">
      <Link href="/" className="text-xl font-bold text-indigo-600">
        Think More
      </Link>

      <div className="flex items-center gap-5 text-sm">
        {user ? (
          <>
            <Link href="/quiz-creator" className="hover:text-indigo-600">My Questions</Link>
            <Link href="/quiz" className="hover:text-indigo-600">Play Quiz</Link>
            <Link href="/practice" className="hover:text-indigo-600">Practice</Link>
            <Link href="/chatbot" className="hover:text-indigo-600">AI Assistant</Link>
            <Link href="/profile" className="hover:text-indigo-600">Profile</Link>
            <span className="hidden text-gray-500 sm:inline">
              {user.displayName || user.email}
            </span>
            <button
              onClick={handleLogout}
              className="rounded bg-gray-900 px-3 py-1.5 text-white hover:bg-gray-700"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="hover:text-indigo-600">Login</Link>
            <Link
              href="/signup"
              className="rounded bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-700"
            >
              Sign up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
