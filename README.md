# ApplyTrack

A job application tracker for students. Save the jobs you want, then move each one across a
board as it goes from Saved to Applied, Interview, and Offer or Rejected.

## Features so far

- Sign up, log in and log out (email and password)
- Add a job with title, company, location, link and description
- Status board with five columns: Saved, Applied, Interview, Offer, Rejected
- The date you applied is saved the first time a job leaves Saved
- Every user only sees their own jobs

## Tech stack

Next.js (App Router, server actions), TypeScript, Tailwind CSS, PostgreSQL on Neon, Prisma,
bcryptjs for password hashing, jose for the signed session cookie, Vitest for tests.

## Run it locally

1. Make a free Postgres database at [neon.tech](https://neon.tech) and copy its connection string.
2. Install and set up the env file:

   ```
   npm install
   copy .env.example .env
   ```

3. In `.env`, paste the connection string as `DATABASE_URL` and set `SESSION_SECRET` to a long
   random string:

   ```
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. Create the tables, then start the app:

   ```
   npm run db:migrate -- --name init
   npm run dev
   ```

5. Open http://localhost:3000, make an account and add a job.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run the unit tests |
| `npm run lint` | Run ESLint |
| `npm run build` | Production build |
| `npm run db:studio` | Browse the database in Prisma Studio |

## Next up

- Chrome extension to save a job from LinkedIn or Greenhouse in one click
- Resume upload and a match score for each job
