"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { Choice, Question, QuestionInput, getQuestions } from "@/lib/db";

const choices: Choice[] = ["A", "B", "C", "D"];

export default function QuizPage() {
  return (
    <ProtectedRoute>
      <Quiz />
    </ProtectedRoute>
  );
}

// Plays the questions the logged-in user saved in the database.
function Quiz() {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, Choice>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getQuestions(user!.uid)
      .then(setQuestions)
      .catch(() => setError("Could not load your questions."))
      .finally(() => setLoading(false));
  }, [user]);

  const answered = Object.keys(answers).length;
  const correct = questions.filter((q) => answers[q.id] === q.correctAnswer).length;

  if (loading) return <p className="p-10 text-center text-gray-500">Loading quiz...</p>;
  if (error) return <p className="p-10 text-center text-red-600">{error}</p>;
  if (questions.length === 0) {
    return (
      <div className="p-10 text-center text-gray-600">
        You have no questions yet.{" "}
        <Link href="/quiz-creator" className="text-indigo-600">Add some first.</Link>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Play Quiz</h1>
        <div className="text-right text-sm">
          <div className="font-semibold">Score: {correct} / {questions.length}</div>
          <div className="text-gray-500">Answered {answered} of {questions.length}</div>
        </div>
      </div>

      {questions.map((q, i) => {
        const picked = answers[q.id];
        return (
          <div key={q.id} className="mb-4 rounded-xl border bg-white p-5 shadow-sm">
            <p className="mb-3 font-semibold">{i + 1}. {q.question}</p>
            <div className="grid gap-2">
              {choices.map((c) => {
                let style = "border-gray-300 hover:bg-gray-50";
                if (picked) {
                  if (c === q.correctAnswer) style = "border-green-500 bg-green-50";
                  else if (c === picked) style = "border-red-500 bg-red-50";
                  else style = "border-gray-200 opacity-60";
                }
                return (
                  <button key={c} disabled={!!picked}
                    onClick={() => setAnswers({ ...answers, [q.id]: c })}
                    className={`rounded border p-2 text-left ${style}`}>
                    {c}. {q[`option${c}` as keyof QuestionInput]}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {answered === questions.length && (
        <div className="mt-6 text-center">
          <p className="mb-3 text-lg font-semibold">
            You got {correct} out of {questions.length} right!
          </p>
          <button onClick={() => setAnswers({})}
            className="rounded bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700">
            Play again
          </button>
        </div>
      )}
    </main>
  );
}
