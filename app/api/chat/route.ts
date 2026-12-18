import { NextResponse } from "next/server";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";

// Runs on the server only, so GOOGLE_API_KEY is never sent to the browser.

const SYSTEM_PROMPT = `You are the Think More quiz assistant inside a quiz app.
You help users:
- write good multiple-choice quiz questions (4 options, one correct answer)
- understand why an answer is right or wrong
- revise topics with short explanations and study tips
- get quiz ideas for any subject
Keep answers short and friendly. Reply in plain text without Markdown (no **, # or backticks). If the user asks about something unrelated to quizzes,
learning or this app, politely say you can only help with quizzes and studying.`;

interface ChatMessage {
  role: "user" | "bot";
  text: string;
}

export async function POST(request: Request) {
  if (!process.env.GOOGLE_API_KEY) {
    return NextResponse.json({ error: "Server is missing GOOGLE_API_KEY." }, { status: 500 });
  }

  let messages: ChatMessage[];
  try {
    const body = await request.json();
    messages = body.messages;
    if (!Array.isArray(messages) || messages.length === 0) throw new Error();
  } catch {
    return NextResponse.json({ error: "Send { messages: [...] } in the body." }, { status: 400 });
  }

  // Keep only the last 20 messages so requests stay small.
  const history = messages.slice(-20).map((m) =>
    m.role === "user" ? new HumanMessage(m.text) : new AIMessage(m.text)
  );

  try {
    const model = new ChatGoogleGenerativeAI({
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      apiKey: process.env.GOOGLE_API_KEY,
      temperature: 0.7,
    });

    const response = await model.invoke([new SystemMessage(SYSTEM_PROMPT), ...history]);

    const reply =
      typeof response.content === "string"
        ? response.content
        : response.content.map((part) => ("text" in part ? part.text : "")).join("");

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Gemini error:", error);
    return NextResponse.json({ error: "The assistant could not answer. Try again." }, { status: 500 });
  }
}
