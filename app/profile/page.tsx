"use client";

import { useEffect, useState, FormEvent } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { Profile, getProfile, saveProfile, deleteProfile } from "@/lib/db";

const emptyProfile: Profile = { name: "", age: "", phone: "" };

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileForm />
    </ProtectedRoute>
  );
}

function ProfileForm() {
  const { user } = useAuth();
  const uid = user!.uid;

  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [exists, setExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getProfile(uid)
      .then((p) => {
        if (p) {
          setProfile(p);
          setExists(true);
        } else {
          setProfile({ ...emptyProfile, name: user?.displayName || "" });
        }
      })
      .catch(() => setError("Could not load your profile."))
      .finally(() => setLoading(false));
  }, [uid, user]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await saveProfile(uid, profile);
      setExists(true);
      setMessage("Profile saved.");
    } catch {
      setError("Could not save your profile.");
    }
  }

  async function handleDelete() {
    if (!confirm("Delete your profile details?")) return;
    setError("");
    try {
      await deleteProfile(uid);
      setProfile(emptyProfile);
      setExists(false);
      setMessage("Profile deleted.");
    } catch {
      setError("Could not delete your profile.");
    }
  }

  if (loading) return <p className="p-10 text-center text-gray-500">Loading profile...</p>;

  const input = "rounded border border-gray-300 p-2 focus:border-indigo-500 focus:outline-none";

  return (
    <main className="mx-auto max-w-md px-6 py-10">
      <h1 className="mb-6 text-3xl font-bold">My Profile</h1>

      <form onSubmit={handleSave} className="flex flex-col gap-3 rounded-xl border bg-white p-6 shadow-sm">
        <p className="text-sm text-gray-500">Email: {user?.email}</p>
        <input className={input} placeholder="Name" required value={profile.name}
          onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
        <input className={input} placeholder="Age" type="number" min={1} value={profile.age}
          onChange={(e) => setProfile({ ...profile, age: e.target.value })} />
        <input className={input} placeholder="Phone" type="tel" value={profile.phone}
          onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />

        <button type="submit" className="rounded bg-indigo-600 p-2 font-medium text-white hover:bg-indigo-700">
          {exists ? "Update profile" : "Save profile"}
        </button>
        {exists && (
          <button type="button" onClick={handleDelete}
            className="rounded border border-red-300 p-2 text-red-600 hover:bg-red-50">
            Delete profile
          </button>
        )}
      </form>

      {message && <p className="mt-4 rounded bg-green-50 p-2 text-sm text-green-700">{message}</p>}
      {error && <p className="mt-4 rounded bg-red-50 p-2 text-sm text-red-600">{error}</p>}
    </main>
  );
}
