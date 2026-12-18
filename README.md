# Think More

Think More is a quiz app where you write your own multiple-choice questions, keep them in one place, practice with questions from a public trivia API, and get help from an AI study assistant.

**Live demo:** https://YOUR-APP.vercel.app

**Team:** Sakshi Shetty · Saniha

## Features

- **Authentication:** email/password and Google Sign-In with Firebase Auth, protected pages and logout. The logged-in user is shared through React Context.
- **My Questions (CRUD):** create, view, edit and delete your own quiz questions, stored per user in Firebase Realtime Database.
- **Play Quiz:** take a quiz made from your saved questions, with a live score.
- **Practice:** load 10 questions from the [Open Trivia DB](https://opentdb.com/) API by category, with loading, error and empty states. You can save any question to My Questions.
- **AI Assistant:** a chatbot built with Google Gemini and LangChain that writes quiz questions, explains answers and gives study tips.
- **Profile:** save, update or delete your name, age and phone.

## Tech stack

Next.js (App Router) · TypeScript · Tailwind CSS · Firebase Authentication · Firebase Realtime Database · Google Gemini · LangChain · Vercel

## Project structure

```
app/
  api/chat/route.ts   Gemini + LangChain chatbot API route
  chatbot/            AI Assistant chat page
  practice/           Open Trivia DB page
  quiz-creator/       My Questions (CRUD)
  quiz/               Play your saved questions
  profile/            Profile (CRUD)
  login/, signup/     Auth pages
components/           Navbar, AuthForm, ProtectedRoute
context/AuthContext.tsx
lib/                  firebase.ts, auth.ts, db.ts
database.rules.json   Realtime Database security rules
```

## Getting started

1. Clone the repo and install dependencies:
   ```bash
   git clone https://github.com/sakshisharathshetty/quiz.git
   cd quiz
   npm install
   ```
2. Copy the example env file and fill in your values:
   ```bash
   cp .env.example .env.local
   ```
3. Run the app:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000.

## Environment variables

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` … `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase console → Project settings → Your apps → Web app config |
| `GOOGLE_API_KEY` | [Google AI Studio](https://aistudio.google.com/app/apikey) (server only, never commit it) |
| `GEMINI_MODEL` | Optional, defaults to `gemini-3.5-flash-lite` |

`.env.local` is ignored by git. Only `.env.example` (with empty values) is committed.

## Firebase setup

1. **Authentication → Sign-in method:** enable **Email/Password** and **Google**.
2. **Realtime Database → Rules:** paste the contents of `database.rules.json` and publish. Each user can only read and write their own data under `users/{uid}`.
3. **Authentication → Settings → Authorized domains:** add your Vercel domain.

## Deployment

The app is deployed on Vercel. Import the GitHub repo, add the same environment variables in **Project Settings → Environment Variables**, and deploy.

## Project documents

- Product Assumptions: _link_
- Design System: _link_
- Wireframe (Figma): _link_
