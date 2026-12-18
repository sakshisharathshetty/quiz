"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { createQuestion, Choice } from "@/lib/db";

// Open Trivia DB: free public REST API, no key needed.
// Docs: https://opentdb.com/api_config.php
const CATEGORIES = [
  { id: 9, name: "General Knowledge" },
  { id: 18, name: "Computers" },
  { id: 19, name: "Mathematics" },
  { id: 17, name: "Science & Nature" },
  { id: 23, name: "History" },
  { id: 22, name: "Geography" },
  { id: 21, name: "Sports" },
];

const LETTERS: Choice[] = ["A", "B", "C", "D"];

interface TriviaApiQuestion {
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
}

interface TriviaQuestion {
  question: string;
  options: string[];
  correct: string;
}

// The API returns text like "Who&#039;s" -> decode to "Who's"
function decodeHtml(text: string) {
  return new DOMParser().parseFromString(text, "text/html").body.textContent || "";
}

function shuffle<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5);
}

export default function PracticePage() {
  return (
    <ProtectedRoute>
      <Practice />
    </ProtectedRoute>
  );
}

function Practice() {
  const { user } = useAuth();
  const [category, setCategory] = useState(18);
  const [questions, setQuestions] = useState<TriviaQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [saved, setSaved] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadQuestions() {
    setLoading(true);
    setError("");
    setAnswers({});
    setSaved({});
    try {
      const res = await fetch(
        `https://opentdb.com/api.php?amount=10&type=multiple&category=${category}`
      );
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const data = await res.json();

      // response_code 1 = not enough questions, 5 = rate limited
      if (data.response_code === 5) throw new Error("Too many requests. Wait a few seconds and retry.");
      if (data.response_code !== 0 && data.response_code !== 1) throw new Error("The trivia API returned an error.");

      const list: TriviaQuestion[] = (data.results as TriviaApiQuestion[]).map((q) => {
        const correct = decodeHtml(q.correct_answer);
        return {
          question: decodeHtml(q.question),
          correct,
          options: shuffle([correct, ...q.incorrect_answers.map(decodeHtml)]),
        };
      });
      setQuestions(list);
    } catch (err) {
      setQuestions([]);
      setError(err instanceof Error ? err.message : "Could not load questions.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  // Save an API question into the user's own questions in Firebase
  async function saveToMyQuestions(index: number) {
    const q = questions[index];
    const correctIndex = q.options.indexOf(q.correct);
    try {
      await createQuestion(user!.uid, {
        question: q.question,
        optionA: q.options[0],
        optionB: q.options[1],
        optionC: q.options[2],
        optionD: q.options[3],
        correctAnswer: LETTERS[correctIndex],
      });
      setSaved({ ...saved, [index]: true });
    } catch {
      setError("Could not save that question.");
    }
  }

  const score = questions.filter((q, i) => answers[i] === q.correct).length;

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Practice</h1>
        <div className="flex items-center gap-2">
          <select
            className="rounded border border-gray-300 p-2"
            value={category}
            onChange={(e) => setCategory(Number(e.target.value))}
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <button onClick={loadQuestions} disabled={loading}
            className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-60">
            New questions
          </button>
        </div>
      </div>

      {/* LOADING STATE */}
      {loading && (
        <div className="flex flex-col items-center gap-3 py-16 text-gray-500">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
          Loading questions...
        </div>
      )}

      {/* ERROR STATE */}
      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="mb-3 text-red-600">{error}</p>
          <button onClick={loadQuestions} className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700">
            Retry
          </button>
        </div>
      )}

      {/* EMPTY STATE */}
      {!loading && !error && questions.length === 0 && (
        <p className="py-16 text-center text-gray-500">
          No questions found for this category. Try another one.
        </p>
      )}

      {/* DATA */}
      {!loading && !error && questions.length > 0 && (
        <>
          <p className="mb-4 text-sm text-gray-600">
            Score: <span className="font-semibold">{score}</span> / {questions.length}
          </p>
          {questions.map((q, i) => {
            const picked = answers[i];
            return (
              <div key={i} className="mb-4 rounded-xl border bg-white p-5 shadow-sm">
                <p className="mb-3 font-semibold">{i + 1}. {q.question}</p>
                <div className="grid gap-2">
                  {q.options.map((opt, j) => {
                    let style = "border-gray-300 hover:bg-gray-50";
                    if (picked) {
                      if (opt === q.correct) style = "border-green-500 bg-green-50";
                      else if (opt === picked) style = "border-red-500 bg-red-50";
                      else style = "border-gray-200 opacity-60";
                    }
                    return (
                      <button key={opt} disabled={!!picked}
                        onClick={() => setAnswers({ ...answers, [i]: opt })}
                        className={`rounded border p-2 text-left ${style}`}>
                        {LETTERS[j]}. {opt}
                      </button>
                    );
                  })}
                </div>
                <button onClick={() => saveToMyQuestions(i)} disabled={saved[i]}
                  className="mt-3 text-sm text-indigo-600 hover:underline disabled:text-gray-400 disabled:no-underline">
                  {saved[i] ? "Saved to My Questions" : "+ Save to My Questions"}
                </button>
              </div>
            );
          })}
        </>
      )}
    </main>
  );
}
