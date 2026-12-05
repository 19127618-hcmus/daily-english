# Daily English – web app

An English-learning web app for grade 4–6 students: **Phonics**, **Cambridge**, **Communication**.
Next.js 16 (App Router) + Supabase (Auth, Postgres, Storage).

## Run locally

```bash
npm install
npm run migrate        # create tables + RLS on Supabase (safe to re-run, only runs new files)
npm run create-teacher -- teacher@example.com "password-at-least-8-chars" "Ms Lan"
npm run seed-demo      # optional: 3 classes, 9 sample lessons, demo students (password 123456)
npm run dev
```

Environment variables: see `.env.example` (copy into `.env.local`, never commit it).
`SUPABASE_DB_URL` uses the **Session pooler** string (IPv4) from Supabase → Connect.

**Required Supabase setting:** Authentication → Sign In / Providers → turn off **Allow new users to sign up**.
Every account is created by a teacher in the app (or by a script); nobody can sign up on their own.

## Sign in

- **Teachers:** email + password.
- **Students:** username (e.g. `minhanh.4a`) + a 6-digit password the teacher creates or resets.
  Internally the username is mapped to an internal email `<username>@hocsinh.dailyenglish.app`
  (set with `STUDENT_EMAIL_DOMAIN`; no real email is sent). Don't change this domain once accounts exist.

## Structure

| Path | Content |
|---|---|
| `/student` | Student home: lessons to do, opened lessons, filter by type |
| `/student/lessons/[id]` | Do a lesson: embedded YouTube video + exercises |
| `/student/achievements`, `/student/settings` | Stars/scores; Settings: language (English/Vietnamese, English by default) + own colours (if the class allows) |
| `/teacher` | Teacher overview: all classes, who hasn't done their lessons |
| `/teacher/schedule` | Drag-and-drop schedule: fixed weekdays or every day, several lessons per session, auto-fill |
| `/teacher/lessons` | Lesson bank, lesson editor (7 exercise types, image upload for matching), preview |
| `/teacher/classes` | Classes & students: create accounts, reset passwords, move students, score table, class colours |

Old Vietnamese paths (`/hs/…`, `/gv/…`) redirect to these (see `next.config.ts`).

Main code:

- `supabase/migrations/` – schema, RLS, `lesson-images` bucket
- `src/lib/questions.ts` – exercise types, the public version (no answers), marking
- `src/lib/theme.ts` – accent + background colours (defaults follow the client demo, not the device's dark mode)
- `src/lib/i18n.ts` – English/Vietnamese UI strings: `tr("English", "Tiếng Việt")`
- `src/app/student/actions.ts`, `src/app/teacher/actions.ts` – Server Actions (always check permissions)
- `src/components/player/` – the exercise player; `park.ts` is a hand-drawn sample picture

## Security

- Students **cannot read the `lessons` table**. The server loads a lesson with the service role after checking
  it is open for the student's class, then sends it (with answers) to the lesson page so each question is
  **marked instantly on the device** without waiting for the network. Unopened lessons are never sent.
- The saved score is **re-marked by the server** from the submitted answers (`submitLesson`); scores from the browser are never trusted.
- Students only see their own class's schedule, and only lessons whose open date has arrived (Vietnam time).
- `SUPABASE_SERVICE_ROLE_KEY` (secret key) is used on the server only.

## Deploy (Vercel)

Import the repo, set **Root Directory = `web`** and **Function Region = Tokyo (hnd1)** (same region as Supabase).
Add 3 variables (either naming style works):
`NEXT_PUBLIC_SUPABASE_URL` or `SUPABASE_URL`; `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `SUPABASE_PUBLISHABLE_KEY`;
`SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY`. After adding or changing variables you must **Redeploy**.
Before handover, clear the demo data: `npm run seed-demo -- --reset` deletes old classes/lessons/students and
recreates the sample data. If you don't need samples, delete them directly in Supabase.

## Code conventions

All code is in English: identifiers, comments, file and route names, commit messages, docs.
Vietnamese appears only as the second argument of `tr("English", "Tiếng Việt")` (UI translations),
in the `vi` fields of label tables, and in sample people's names.
