"use client";

import { useEffect, useRef, useState, FormEvent } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";

interface ChatMessage {
  role: "user" | "bot";
  text: string;
}

const SUGGESTIONS = [
  "Give me 3 quiz questions about React hooks",
  "Explain the difference between let and const",
  "How do I write a good multiple-choice question?",
];

export default function ChatbotPage() {
  return (
    <ProtectedRoute>
      <Chatbot />
    </ProtectedRoute>
  );
}

function Chatbot() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "bot", text: "Hi! I'm your quiz assistant. Ask me to make questions, explain answers or give study tips." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const newHistory: ChatMessage[] = [...messages, { role: "user", text: trimmed }];
    setMessages(newHistory);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Skip the greeting: it's not part of the real conversation
        body: JSON.stringify({ messages: newHistory.slice(1) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setMessages([...newHistory, { role: "bot", text: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  return (
    <main className="mx-auto flex h-[calc(100vh-4rem)] max-w-2xl flex-col px-6 py-6">
      <h1 className="mb-4 text-3xl font-bold">AI Assistant</h1>

      <div className="flex-1 space-y-3 overflow-y-auto rounded-xl border bg-white p-4 shadow-sm">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2 ${
                m.role === "user" ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-900"
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-gray-100 px-4 py-2 text-gray-500">Thinking...</div>
          </div>
        )}

        {messages.length === 1 && !loading && (
          <div className="flex flex-wrap gap-2 pt-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)}
                className="rounded-full border border-indigo-200 px-3 py-1 text-sm text-indigo-700 hover:bg-indigo-50">
                {s}
              </button>
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && <p className="mt-3 rounded bg-red-50 p-2 text-sm text-red-600">{error}</p>}

      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <input
          className="flex-1 rounded border border-gray-300 p-3 focus:border-indigo-500 focus:outline-none"
          placeholder="Ask about any quiz topic..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}
          className="rounded bg-indigo-600 px-5 text-white hover:bg-indigo-700 disabled:opacity-60">
          Send
        </button>
      </form>
    </main>
  );
}
