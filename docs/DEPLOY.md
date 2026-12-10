# Deploying ApplyTrack

Everything here uses free plans:

- **Neon** for the Postgres database
- **Render** for the Python match service in `service/` (built from its Dockerfile)
- **Vercel** for the Next.js app

Do the steps in this order, because each one needs an address or a key from the one before.
You need the repo pushed to GitHub first.

## 1. Neon (database)

1. Log in at [neon.tech](https://neon.tech) and click **New Project**. Call it `applytrack-prod`
   so test accounts from your laptop don't end up in the live app.
2. On the project dashboard click **Connect**, keep the default branch and database, and copy
   the connection string. It starts with `postgresql://` and ends with `?sslmode=require`.
3. Create the tables. On Vercel this happens by itself: Vercel runs the `vercel-build` script,
   which applies any new migrations before building. It uses `DATABASE_URL_UNPOOLED` (added by
   the Neon integration in Vercel's **Storage** tab) and falls back to `DATABASE_URL`.
   To do it by hand instead, on your own computer, from the repo root, in PowerShell:

   ```
   $env:DATABASE_URL="paste the Neon connection string here"
   npm run db:deploy
   ```

   `db:deploy` runs `prisma migrate deploy`, which applies the files in `prisma/migrations`.
   You only do this once, and again later only if a new migration is added.
   Close that terminal afterwards so the live database URL isn't used by mistake.

## 2. Render (match service)

1. Log in at [render.com](https://render.com) with GitHub.
2. Click **New** > **Blueprint** and pick the ApplyTrack repo. Render reads `render.yaml` from
   the repo root, which describes one free Docker web service called `applytrack-service`.
3. Render asks for `GEMINI_API_KEY`. Paste a free key from
   [Google AI Studio](https://aistudio.google.com/apikey), or leave it empty to use only the
   TF-IDF score (bullet suggestions will then say a key is needed). The key also turns on the
   pgvector match scores: the app asks the service for embeddings and stores them in Neon.
4. Click **Apply** (Render may call it **Deploy Blueprint**) and wait for the build to finish.
   It can take a few minutes.
5. Open the service and copy its address from the top of the page. It ends in `.onrender.com`.
   Check it works by opening that address with `/health` on the end. You should see
   `{"status":"ok"}`.

The service listens on the port Render gives it in `$PORT`. The Dockerfile falls back to 8000
when you run it yourself.

### The free service sleeps

A free Render service spins down after 15 minutes without requests and takes about a minute to
start again. The app waits 15 seconds for the service, so the first job page you open after a
quiet spell may say "Score unavailable". That request still wakes the service up, so reload a
minute later and the score shows. A resume upload at that moment fails the same way: try again
in a minute.

## 3. Vercel (web app)

1. Log in at [vercel.com](https://vercel.com) with GitHub and click **Add New** > **Project**.
2. Import the ApplyTrack repo. Vercel detects Next.js. Leave the root directory as the repo root
   and leave the build settings as they are.
3. Open **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | The Neon connection string from step 1 |
   | `SESSION_SECRET` | A new long random string (see below). Don't reuse the one in your `.env` |
   | `MATCH_SERVICE_URL` | The Render address from step 2, like `https://....onrender.com` |
   | `ADMIN_EMAILS` | The email you will sign up with, so you can open `/stats` |

   Make a secret with:

   ```
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. Click **Deploy**. The build doesn't need any of these values, only the running app does.
   `npm install` runs `prisma generate` for you.
5. Open the address Vercel gives you (it ends in `.vercel.app`), sign up, and add a job.

If you change an environment variable later, open **Deployments**, click the three dots on the
latest one and pick **Redeploy**. A deployment keeps the values it was built with.

## 4. Chrome extension

The extension talks to `http://localhost:3000` until you tell it otherwise.

1. Reload the extension on `chrome://extensions` if you changed it.
2. Right click the extension icon and pick **Options**.
3. Enter your Vercel address (just `https://your-app.vercel.app`, no path) and click **Save**.
4. Chrome asks to let the extension read and change data on that site. Click **Allow**. The
   extension needs this to send your login cookie.
5. Log in to the deployed app in the same Chrome profile, then save a job from LinkedIn or
   Greenhouse.

## 5. Check it all works

- `https://<render address>/health` shows `{"status":"ok"}`
- Sign up on the Vercel site and add a job by hand
- Upload a resume, open a job with a description and see a score (reload once if the service was asleep)
- Save a job with the extension
- Open `/stats` while logged in as the admin email. Any other account gets a 404

## If something goes wrong

- **Sign up fails with a server error.** The tables probably don't exist. Run step 1.3 again
  with the Neon URL that Vercel uses.
- **Score unavailable every time.** Open the Render `/health` address. If that works, check
  that `MATCH_SERVICE_URL` on Vercel is exactly that address and redeploy.
- **Your local database was made with `npm run db:migrate` before `prisma/migrations` was in
  the repo**, and Prisma now says the migrations don't match. Mark the first migration as
  already applied on that database: `npx prisma migrate resolve --applied 20261207000000_init`.
