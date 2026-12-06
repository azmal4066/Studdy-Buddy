# Study Buddy – AI Study Companion

Static front-end (`index.html`, `style.css`, `app.js`) + one Vercel serverless function (`api/chat.js`) that keeps your Anthropic API key private.

## Deploy on Vercel
1. Push this folder to a GitHub repo.
2. vercel.com > Add New > Project > import the repo (no build settings needed).
3. Project Settings > Environment Variables: add `ANTHROPIC_API_KEY` (and optionally `MODEL`, default `claude-sonnet-5-5`).
4. Deploy (redeploy after adding the variable).

## Run locally
`npm i -g vercel`, create `.env` with `ANTHROPIC_API_KEY=...`, then run `vercel dev`.
(Opening index.html directly will not work because /api/chat needs the server.)

## Features
Ask (text, photo, voice, step-by-step, study-only filter, Tutor mode, Explain like I'm 10, read aloud), Quiz (MCQ, levels, timer, hints), Flashcards with spaced repetition,
Short notes (print to PDF), Study planner + countdown, Pomodoro focus, XP / levels / streaks / badges, topic strength, dark/light theme, circular wheel navigation (swipe, drag or scroll).

## Safety
- API key stays in Vercel env vars, never in the browser.
- Server enforces a study-only system prompt, caps tokens and message count, and rate-limits 30 requests/min per IP (best-effort, in memory).
- For heavy public use add login (e.g. Supabase) and a persistent rate limit.
