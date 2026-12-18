# Think More - Quiz App

A quiz app made with Next.js and Firebase for Tech Sprint 2.0.

Users can sign up, make their own quiz questions, play them, practice with questions from the Open Trivia API and ask an AI chatbot for help.

Team: Sakshi Shetty, Saniha

Live link: https://quiz-theta-sepia.vercel.app

## Features

- Login and signup with email/password and Google (Firebase Auth)
- Add, edit and delete your own questions (Firebase Realtime Database)
- Play a quiz with your saved questions
- Practice page using the Open Trivia DB API
- AI chatbot using Gemini and LangChain
- Profile page

## Tech used

Next.js, JavaScript, Tailwind CSS, Firebase, Gemini API, LangChain

## How to run

1. Clone the repo

```
git clone https://github.com/sakshisharathshetty/quiz.git
cd quiz
npm install
```

2. Make a `.env.local` file (copy from `.env.example`) and add your Firebase config and Gemini API key

3. Run

```
npm run dev
```

Open http://localhost:3000

## Firebase setup

- Enable Email/Password and Google in Authentication
- Copy the rules from `database.rules.json` into Realtime Database rules

## Documents

- Product Assumptions: (add link)
- Design System: (add link)
- Wireframe: (add link)
