import { ref, push, set, get, update, remove } from "firebase/database";
import { database } from "./firebase";

// Data is stored per user:
//   users/{uid}/profile
//   users/{uid}/questions/{questionId}

export type Choice = "A" | "B" | "C" | "D";

export interface QuestionInput {
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: Choice;
}

export interface Question extends QuestionInput {
  id: string;
  createdAt: number;
  updatedAt: number;
}

export interface Profile {
  name: string;
  age: string;
  phone: string;
}

const questionsPath = (uid: string) => `users/${uid}/questions`;
const profilePath = (uid: string) => `users/${uid}/profile`;

// ---------- Questions: Create / Read / Update / Delete ----------

export async function createQuestion(uid: string, data: QuestionInput): Promise<string> {
  const newRef = push(ref(database, questionsPath(uid)));
  const now = Date.now();
  await set(newRef, { ...data, createdAt: now, updatedAt: now });
  return newRef.key as string;
}

export async function getQuestions(uid: string): Promise<Question[]> {
  const snapshot = await get(ref(database, questionsPath(uid)));
  if (!snapshot.exists()) return [];
  const value = snapshot.val() as Record<string, Omit<Question, "id">>;
  return Object.entries(value)
    .map(([id, q]) => ({ id, ...q }))
    .sort((a, b) => a.createdAt - b.createdAt);
}

export async function updateQuestion(uid: string, id: string, data: QuestionInput) {
  await update(ref(database, `${questionsPath(uid)}/${id}`), {
    ...data,
    updatedAt: Date.now(),
  });
}

export async function deleteQuestion(uid: string, id: string) {
  await remove(ref(database, `${questionsPath(uid)}/${id}`));
}

// ---------- Profile: Create / Read / Update / Delete ----------

export async function getProfile(uid: string): Promise<Profile | null> {
  const snapshot = await get(ref(database, profilePath(uid)));
  return snapshot.exists() ? (snapshot.val() as Profile) : null;
}

export async function saveProfile(uid: string, profile: Profile) {
  await set(ref(database, profilePath(uid)), profile);
}

export async function deleteProfile(uid: string) {
  await remove(ref(database, profilePath(uid)));
}
