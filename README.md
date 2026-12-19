# LumenForge — standalone shop

The LumenForge pet-tag shop as a self-contained app you can host
anywhere: the round-tag configurator with both name-generation modes
(design library via Ideogram, lettering styles via Gemini), the
3-generations-then-30-minute-cooldown limit, the checkout form with the
mandatory back-of-tag phone number, Stripe payment links, and the order
emails with the production SVG attached.

It is one Node server + one React page + two small Python scripts,
packaged as a single Docker container. No Muse platform pieces remain:
the database is a plain SQLite file, background generation runs as
in-process jobs, payments use your own Stripe key, and email goes out
through your own SMTP mailbox.

## What you need before deploying

Four accounts/keys, all yours (details in `.env.example`):

1. **Ideogram API key** — design-library generations. ideogram.ai → API.
2. **Google Gemini API key** — lettering generations. aistudio.google.com.
3. **Stripe secret key** — a *restricted* key is enough: Products
   (write), Prices (write), Payment Links (write), Checkout Sessions
   (read). The shop creates the two standing products itself on first
   use, then one payment link per order.
4. **An SMTP mailbox** — order emails are sent from it. For Gmail use
   `smtp.gmail.com`, port 587, your address as the user, and an
   **App Password** as the password (the normal password won't work).

Plus a host with Docker support and a **persistent disk** — Render or
Railway both work.

## ⚠️ The one thing that must not be skipped: the persistent disk

Everything the shop remembers — orders, customer generations, the
production SVGs — lives in one folder (`/data` in the container).
Managed hosts wipe the container's own filesystem on every redeploy.
**Attach a persistent disk and mount it at `/data`** (Render: Disks →
Add Disk, mount path `/data`, 1 GB is plenty; Railway: add a Volume
mounted at `/data`). Without it, the first redeploy erases every order.

## Deploy on Render (the simple route)

1. Put this folder in a Git repository (GitHub) — or use Render's
   "deploy from Docker image" after building locally.
2. Render dashboard → **New → Web Service** → connect the repo.
   Render detects the `Dockerfile`. Instance type: the smallest with
   ≥1 GB RAM is fine (generation spikes briefly when Python runs).
3. **Disks** → Add Disk → mount path `/data`, size 1 GB.
4. **Environment** → add every variable from `.env.example`:
   the four keys above, `SMTP_*`, `MAIL_FROM`, `OWNER_EMAIL`
   (your inbox), `PUBLIC_BASE_URL` (your domain, e.g.
   `https://lumen-forge.eu`), and a long random `SESSION_SECRET`.
   `DATA_DIR` is already `/data` in the image; `PORT` is set by Render.
5. Deploy. Open the service URL — the shop should load.
6. Point your domain at it: Render → Settings → Custom Domains → add
   `lumen-forge.eu`, then set the DNS record Render shows you at your
   domain registrar.

Railway is the same shape: New Project → deploy from repo (Dockerfile
detected) → add a Volume at `/data` → set the same variables → attach
your domain under Settings → Networking.

## Run it locally (to look before you deploy)

```bash
cp .env.example .env        # fill in what you have; empty keys are OK
npm run install:all
npm run build:client
npm start                   # http://localhost:3000
```

With a key left empty, that part simply says "not connected yet" to the
customer and never charges or uses a generation attempt — so you can
click through the whole shop safely before adding real keys.

## How it fits together

```
client/     the shop page (React + Vite) — same UI as the Muse Space
server/     Node (Express) — POST /api/<action>, serves the page and
            generated artwork under /blobs/…
pipelines/  ideogram_pipeline.py / lettering_pipeline.py — the same
            generation scripts, reading keys from the environment
data/       (created at runtime) SQLite DB + artwork + job folders —
            this is the folder that must live on the persistent disk
```

Prices and delivery zones live in `server/src/pricing.js` (tags
€42/45/48/56/58 by size, second-design back +50%; delivery LV €5.90,
EU €9.70, UK+Norway €9.90, USA €20, rest of world €20).

Payment flow: placing an order creates a Stripe Payment Link for that
order's exact total; when the customer returns, the shop checks with
Stripe whether that link has a paid checkout session. Only then is the
order marked paid and the two emails sent — the workshop email to
`OWNER_EMAIL` with **production.svg attached**, and a confirmation to
the customer. Each order's emails are sent exactly once, even if the
customer reloads the confirmation page.

## Honest limitations

- **The first real card payment is the first live test.** The Stripe
  account only has live keys, so the link creation and verification
  code paths were tested locally against invalid keys (they fail
  politely, orders still save) — but no real charge has gone through
  this standalone build yet. Make your first order a small test one
  and check the emails arrive.
- **The Docker image was not built in the development VM** (no Docker
  there). The app itself was run and tested directly (Node + Python);
  the Dockerfile uses the same versions. If the host's build log ever
  complains about a Python package, the pins are in
  `pipelines/requirements.txt`.
- Generation quality depends on your Ideogram/Gemini quotas, exactly
  as before. A failed generation never uses a customer's attempt —
  the attempt is refunded automatically.
- One container, in-process jobs: if the host restarts mid-generation,
  that one generation fails and is refunded; nothing else is affected.
  Don't scale this to multiple instances (they would each have their
  own database) — one instance is the design.
