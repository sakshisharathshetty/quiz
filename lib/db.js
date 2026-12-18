import { ref, push, set, get, update, remove } from "firebase/database";
import { database } from "./firebase";

// Data is stored per user:
//   users/{uid}/profile
//   users/{uid}/questions/{questionId}

const questionsPath = (uid) => `users/${uid}/questions`;
const profilePath = (uid) => `users/${uid}/profile`;

// ---------- Questions: Create / Read / Update / Delete ----------

export async function createQuestion(uid, data) {
  const newRef = push(ref(database, questionsPath(uid)));
  const now = Date.now();
  await set(newRef, { ...data, createdAt: now, updatedAt: now });
  return newRef.key;
}

export async function getQuestions(uid) {
  const snapshot = await get(ref(database, questionsPath(uid)));
  if (!snapshot.exists()) return [];
  const value = snapshot.val();
  return Object.entries(value)
    .map(([id, q]) => ({ id, ...q }))
    .sort((a, b) => a.createdAt - b.createdAt);
}

export async function updateQuestion(uid, id, data) {
  await update(ref(database, `${questionsPath(uid)}/${id}`), {
    ...data,
    updatedAt: Date.now(),
  });
}

export async function deleteQuestion(uid, id) {
  await remove(ref(database, `${questionsPath(uid)}/${id}`));
}

// ---------- Profile: Create / Read / Update / Delete ----------

export async function getProfile(uid) {
  const snapshot = await get(ref(database, profilePath(uid)));
  return snapshot.exists() ? snapshot.val() : null;
}

export async function saveProfile(uid, profile) {
  await set(ref(database, profilePath(uid)), profile);
}

export async function deleteProfile(uid) {
  await remove(ref(database, profilePath(uid)));
}
