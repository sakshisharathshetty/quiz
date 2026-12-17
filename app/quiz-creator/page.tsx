"use client";

import { useEffect, useState, FormEvent } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import {
  Choice,
  Question,
  QuestionInput,
  createQuestion,
  getQuestions,
  updateQuestion,
  deleteQuestion,
} from "@/lib/db";

const emptyForm: QuestionInput = {
  question: "",
  optionA: "",
  optionB: "",
  optionC: "",
  optionD: "",
  correctAnswer: "A",
};

const choices: Choice[] = ["A", "B", "C", "D"];

export default function QuizCreatorPage() {
  return (
    <ProtectedRoute>
      <QuizCreator />
    </ProtectedRoute>
  );
}

function QuizCreator() {
  const { user } = useAuth();
  const uid = user!.uid;

  const [form, setForm] = useState<QuestionInput>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // READ
  async function loadQuestions() {
    setLoading(true);
    setError("");
    try {
      setQuestions(await getQuestions(uid));
    } catch {
      setError("Could not load your questions.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  // CREATE or UPDATE
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      if (editingId) {
        await updateQuestion(uid, editingId, form);
        setMessage("Question updated.");
      } else {
        await createQuestion(uid, form);
        setMessage("Question saved.");
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadQuestions();
    } catch {
      setError("Could not save the question. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(q: Question) {
    const { id, createdAt, updatedAt, ...input } = q;
    setForm(input);
    setEditingId(id);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setForm(emptyForm);
    setEditingId(null);
  }

  // DELETE
  async function handleDelete(id: string) {
    if (!confirm("Delete this question?")) return;
    setError("");
    try {
      await deleteQuestion(uid, id);
      if (editingId === id) cancelEdit();
      setQuestions((prev) => prev.filter((q) => q.id !== id));
      setMessage("Question deleted.");
    } catch {
      setError("Could not delete the question.");
    }
  }

  const input = "rounded border border-gray-300 p-2 focus:border-indigo-500 focus:outline-none";

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="mb-6 text-3xl font-bold">My Questions</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">{editingId ? "Edit question" : "Add a question"}</h2>

        <input className={input} placeholder="Question" required value={form.question}
          onChange={(e) => setForm({ ...form, question: e.target.value })} />

        {choices.map((c) => {
          const key = `option${c}` as keyof QuestionInput;
          return (
            <input key={c} className={input} placeholder={`Option ${c}`} required
              value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          );
        })}

        <label className="text-sm text-gray-600">
          Correct answer
          <select className={`${input} ml-2`} value={form.correctAnswer}
            onChange={(e) => setForm({ ...form, correctAnswer: e.target.value as Choice })}>
            {choices.map((c) => <option key={c} value={c}>Option {c}</option>)}
          </select>
        </label>

        <div className="flex gap-3">
          <button type="submit" disabled={saving}
            className="flex-1 rounded bg-indigo-600 p-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
            {saving ? "Saving..." : editingId ? "Update question" : "Save question"}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="rounded border px-4 hover:bg-gray-50">
              Cancel
            </button>
          )}
        </div>
      </form>

      {message && <p className="mt-4 rounded bg-green-50 p-2 text-sm text-green-700">{message}</p>}
      {error && <p className="mt-4 rounded bg-red-50 p-2 text-sm text-red-600">{error}</p>}

      <h2 className="mb-4 mt-10 text-2xl font-bold">Saved questions ({questions.length})</h2>

      {loading ? (
        <p className="text-gray-500">Loading questions...</p>
      ) : questions.length === 0 ? (
        <p className="text-gray-500">No questions yet. Add your first one above.</p>
      ) : (
        questions.map((q) => (
          <div key={q.id} className="mb-3 rounded-xl border bg-white p-4 shadow-sm">
            <p className="font-semibold">{q.question}</p>
            {choices.map((c) => (
              <p key={c} className={q.correctAnswer === c ? "font-medium text-green-600" : ""}>
                {c}. {q[`option${c}` as keyof QuestionInput]}
              </p>
            ))}
            <div className="mt-3 flex gap-2 text-sm">
              <button onClick={() => startEdit(q)} className="rounded border px-3 py-1 hover:bg-gray-50">
                Edit
              </button>
              <button onClick={() => handleDelete(q.id)}
                className="rounded border border-red-300 px-3 py-1 text-red-600 hover:bg-red-50">
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </main>
  );
}
