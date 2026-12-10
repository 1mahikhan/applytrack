# ApplyTrack

A job application tracker for students. Save the jobs you want, then move each one across a
board as it goes from Saved to Applied, Interview, and Offer or Rejected.

## Demo

**Live:** https://applytrack-phi-smoky.vercel.app (the match service runs on Render's free plan and can take a minute to wake up)

### Try it in 2 minutes

1. Open the live site and sign up with any email and password.
2. Click **+ Add job** and paste in a real posting: title, company and the full description.
3. Change the job's status dropdown from Saved to Applied. The applied date is filled in for you.
4. Click **Resume** and upload your resume as a PDF.
5. Open the job. It shows a 0-100 match score and the skills in the posting your resume
   doesn't mention. The match service is on Render's free plan and sleeps when nobody uses it,
   so the first score after a quiet spell can take about a minute.
6. Optional: load the Chrome extension (below), open a LinkedIn or Greenhouse job and click
   **Save job**. It shows up in your Saved column.

### Deploy your own

The match service goes on Render and the app on Vercel, with a free Neon database.
[docs/DEPLOY.md](docs/DEPLOY.md) has every step, including the one-time database migration.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/1mahikhan/applytrack)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2F1mahikhan%2Fapplytrack&env=DATABASE_URL,SESSION_SECRET,MATCH_SERVICE_URL,ADMIN_EMAILS&envDescription=See%20.env.example%20and%20docs%2FDEPLOY.md&envLink=https%3A%2F%2Fgithub.com%2F1mahikhan%2Fapplytrack%2Fblob%2Fmain%2Fdocs%2FDEPLOY.md)

Deploy the service first so its URL can go in `MATCH_SERVICE_URL`.

## Features so far

- Sign up, log in and log out (email and password)
- Add a job with title, company, location, link and description
- Status board with five columns: Saved, Applied, Interview, Offer, Rejected
- The date you applied is saved the first time a job leaves Saved
- Every user only sees their own jobs
- Chrome extension that saves a LinkedIn or Greenhouse job in one click
- Upload your resume (PDF) and see a 0-100 match score on each job page
- The resume page lists your saved jobs closest to your resume, found with a pgvector search
- Each job page lists the skills in the posting that your resume doesn't mention
- "Suggest bullets" asks Gemini for resume bullets tailored to the job
- A `/stats` page with user and job counts, only for admin emails

## Tech stack

Next.js (App Router, server actions), TypeScript, Tailwind CSS, PostgreSQL on Neon with pgvector, Prisma,
bcryptjs for password hashing, jose for the signed session cookie, Vitest for tests.
The match service in `service/` is Python: FastAPI, pypdf, scikit-learn, the Google Gemini
API (free tier) and pytest.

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
   npm run db:migrate
   npm run dev
   ```

5. Open http://localhost:3000, make an account and add a job.

The board works on its own. Resume upload, match scores, missing skills and bullet ideas also
need the match service below running at `MATCH_SERVICE_URL`.

## Chrome extension

The `extension/` folder is a Manifest V3 Chrome extension. Open a job posting, click the
extension, then click **Save job**. It reads the title, company, location, link and
description from the page and sends them to `POST /api/jobs`, which adds the job to your
Saved column.

### Install it

1. Download `applytrack-extension.zip` from the latest
   [release](https://github.com/1mahikhan/applytrack/releases) and unzip it, or use the
   `extension` folder from a clone.
2. Log in to the live app at https://applytrack-phi-smoky.vercel.app in the same Chrome profile.
3. Go to `chrome://extensions` and turn on **Developer mode**.
4. Click **Load unpacked** and pick the unzipped folder.
5. Pin the extension, open a job page and click it.

### How it finds the app

The extension saves to the live app by default. To use a local copy instead, right click the
extension, open **Options**, and enter `http://localhost:3000`. For any other address Chrome asks
to allow the extension on that site, because the extension can only send your login cookie to
sites it has permission for. If you are not logged in, the popup shows a link to the login page.

### Pages that work

- LinkedIn job pages: `linkedin.com/jobs/view/...`
- The job open in the right pane of LinkedIn job search (`linkedin.com/jobs/search/?currentJobId=...`)
- Greenhouse job pages on `boards.greenhouse.io` and `job-boards.greenhouse.io`

LinkedIn and Greenhouse change their page layouts sometimes. If the popup says it can't find the
job, the CSS selectors at the top of `extension/linkedin.js` or `extension/greenhouse.js` need
updating. Greenhouse boards embedded inside a company's own careers site are not supported.

## Match service

`service/` is a small FastAPI app. The Next.js server calls it, the browser never does.

| Endpoint | What it does |
|---|---|
| `GET /health` | Returns `{"status": "ok"}` |
| `POST /resume` | Takes a PDF upload (max 2 MB) and returns its text |
| `POST /embed` | Takes `text` and returns its 768-number Gemini embedding (needs a key) |
| `POST /match` | Takes `resume_text` and `job_description`, returns a 0-100 `score` and the `method` used |
| `POST /missing-skills` | Skills from a built-in list that are in the posting but not in the resume |
| `POST /suggest-bullets` | Asks Gemini for up to 5 resume bullets as JSON, checked with Pydantic |

### How the score works

If `GEMINI_API_KEY` is set, the resume and the job description are turned into Gemini
embeddings and the score is their cosine similarity times 100 (`"method": "gemini"`). With no
key, or if the Gemini call fails or hits the free rate limit, it falls back to TF-IDF cosine
similarity from scikit-learn (`"method": "tfidf"`), which works offline. The two methods use
different scales: TF-IDF only counts shared words, so its scores are much lower. Compare
scores from the same method only.

With a key, the web app also stores each job's and the resume's embedding in a pgvector
`vector(768)` column (`lib/embeddings.ts`). The job page then scores with pgvector's cosine
distance (`1 - (job.embedding <=> resume.embedding)`, shown as "pgvector cosine similarity"), so
a job is only sent to Gemini once. The resume page orders your saved jobs by the same distance
to show the closest ones. Embeddings are made after a job is saved, so the extension doesn't
wait for the service, and the job page makes any that are missing.

Missing skills don't use AI. The service checks the posting and the resume against a list of
about 80 skills in `service/skills.py`.

Bullet suggestions need a key. Without one, `/suggest-bullets` answers 503 with a message
saying `GEMINI_API_KEY` is needed. If Gemini wraps its JSON in a code block or adds a
sentence around it, the service cleans that up; if the answer still doesn't fit the expected
shape it answers 502.

### Run it locally

Python 3.10 or newer. From the repo root:

```
cd service
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

(On Mac or Linux, activate with `source .venv/bin/activate`.)

Then set `MATCH_SERVICE_URL="http://localhost:8000"` in the app's `.env` and restart
`npm run dev`. Upload your resume from the **Resume** link on the board, then open any job.
If the service is off, the job page still loads and says "Score unavailable".

Run the tests (no key or internet needed, Gemini is mocked):

```
cd service
pytest
```

### Environment variables (service)

| Name | Needed | What it is |
|---|---|---|
| `GEMINI_API_KEY` | No | Free key from [Google AI Studio](https://aistudio.google.com/apikey). Turns on Gemini scores and bullet suggestions |
| `GEMINI_MODEL` | No | Model for bullet suggestions, default `gemini-2.5-flash` |
| `GEMINI_EMBED_MODEL` | No | Model for embeddings, default `gemini-embedding-001` |

Set them in the terminal before starting uvicorn, for example `set GEMINI_API_KEY=...` in
Command Prompt or `$env:GEMINI_API_KEY="..."` in PowerShell.

### Docker

```
cd service
docker build -t applytrack-service .
docker run -p 8000:8000 -e GEMINI_API_KEY=your-key applytrack-service
```

The container listens on `$PORT` (8000 if it isn't set), which is what Render expects.

### What isn't tested

- The real Gemini API. Tests replace it with fakes, so the model names, the free tier limits
  and the quality of the scores and bullets have only been checked by hand, if at all.
- The Dockerfile has not been built in CI.
- The steps in `docs/DEPLOY.md` have been written but not yet followed end to end.
- PDF tests use a tiny generated PDF. Real resumes with columns, tables or images can come
  out with words in a strange order, and scanned PDFs have no text at all.
- The skills list is plain word matching, so it misses skills written another way and can
  match words like "react" used in a normal sentence.
- The Next.js pages that call the service (resume upload, job page) have no automated tests;
  only `lib/matchservice.ts` and `lib/resume.ts` do.

## Deploying

The app runs on Vercel, the match service on Render (Docker, from `render.yaml`) and the
database on Neon, all on free plans. [docs/DEPLOY.md](docs/DEPLOY.md) has the steps, including
the one-time database migration and pointing the extension at the live site.

Live app: https://applytrack-phi-smoky.vercel.app

## Analytics

`/stats` shows the total number of users, total saved jobs, jobs added in the last 7 days and
jobs per status. It only shows counts, never anyone's job details. Only accounts whose email is
in `ADMIN_EMAILS` (comma separated) can open it, everyone else gets a 404.

Real usage, measured from `/stats` on the live app:

| Date | Users | Saved jobs | Jobs added in the last 7 days |
|---|---|---|---|
| not measured yet | | | |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run the unit tests |
| `npm run lint` | Run ESLint |
| `npm run build` | Production build |
| `npm run db:studio` | Browse the database in Prisma Studio |
| `npm run db:deploy` | Apply the migrations in `prisma/migrations` (used once for the live database) |
