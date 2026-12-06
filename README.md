# ApplyTrack

A job application tracker for students. Save the jobs you want, then move each one across a
board as it goes from Saved to Applied, Interview, and Offer or Rejected.

## Features so far

- Sign up, log in and log out (email and password)
- Add a job with title, company, location, link and description
- Status board with five columns: Saved, Applied, Interview, Offer, Rejected
- The date you applied is saved the first time a job leaves Saved
- Every user only sees their own jobs
- Chrome extension that saves a LinkedIn or Greenhouse job in one click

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

## Chrome extension

The `extension/` folder is a Manifest V3 Chrome extension. Open a job posting, click the
extension, then click **Save job**. It reads the title, company, location, link and
description from the page and sends them to `POST /api/jobs`, which adds the job to your
Saved column.

### Load it

1. Start the app (`npm run dev`) and log in at http://localhost:3000 in the same Chrome profile.
2. Go to `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the `extension` folder.
4. Pin the extension, open a job page and click it.

### How it finds the app

The app address defaults to `http://localhost:3000`. To use a deployed copy, right click the
extension, open **Options**, and enter its address. Chrome asks to allow the extension on that
site, because the extension can only send your login cookie to sites it has permission for.
If you are not logged in, the popup shows a link to the login page.

### Pages that work

- LinkedIn job pages: `linkedin.com/jobs/view/...`
- The job open in the right pane of LinkedIn job search (`linkedin.com/jobs/search/?currentJobId=...`)
- Greenhouse job pages on `boards.greenhouse.io` and `job-boards.greenhouse.io`

LinkedIn and Greenhouse change their page layouts sometimes. If the popup says it can't find the
job, the CSS selectors at the top of `extension/linkedin.js` or `extension/greenhouse.js` need
updating. Greenhouse boards embedded inside a company's own careers site are not supported.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run the unit tests |
| `npm run lint` | Run ESLint |
| `npm run build` | Production build |
| `npm run db:studio` | Browse the database in Prisma Studio |

## Next up

- Resume upload and a match score for each job
