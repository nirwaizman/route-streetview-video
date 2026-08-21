# PromptLib plan server

A small Node service that turns a user's free-text goal into a tailored prompt
plan using the Claude API. The app talks to it from the **בנה לי / Build** tab.

It exists for one reason: an API key must never ship inside a published mobile
app — anyone can extract it from the bundle and spend your money. The key lives
here, on a machine you control, and the app only sees plans.

**The app runs fine without this server.** If it is unreachable or not
configured, the app falls back to its built-in offline plans, so nothing breaks.

## Run it locally

```bash
cd server
npm install
cp .env.example .env       # then paste your key into .env
npm run dev
```

Get a key at <https://console.anthropic.com/settings/keys>.

Check it is alive:

```bash
curl http://localhost:8787/health
```

Then point the app at it — in `prompt-library-app/.env`:

```
EXPO_PUBLIC_PLAN_API_URL=http://localhost:8787
```

Restart `npx expo start` after changing that; Expo reads it at bundle time.
On a physical phone, `localhost` means the phone itself — use your computer's
LAN address instead (e.g. `http://192.168.1.20:8787`).

## Deploy it

Any Node host works — Render, Railway, Fly.io, a VPS. Build with `npm run build`
and start with `npm start`. Set `ANTHROPIC_API_KEY` as a secret environment
variable in the host's dashboard; never commit it. Then set
`EXPO_PUBLIC_PLAN_API_URL` to the deployed HTTPS URL and rebuild the app.

## API

### `POST /api/plan`

```json
{ "goal": "an app for tracking workouts and meals", "locale": "en" }
```

Returns `projectType`, `emoji`, and an ordered `steps` array. Each step has
`title`, `outcome`, `prompt`, `modelRatings` (1–10 for claude / chatgpt /
gemini / grok) and `ratingNote`. The shape is enforced by a Zod schema through
structured outputs, so a malformed response is an error rather than a broken
screen.

| Status | Meaning | What the app does |
|---|---|---|
| 200 | Plan generated | Shows it, badged "✨ written for you" |
| 400 | Goal shorter than 6 or longer than 300 chars | — (the app validates first) |
| 422 | Model declined the goal | Falls back to the offline plan |
| 429 | Rate limit — this server's or Anthropic's | Falls back, offers retry |
| 5xx | Missing key, upstream failure | Falls back to the offline plan |

### `GET /health`

Returns the configured model and effort level.

## Configuration

| Variable | Default | Notes |
|---|---|---|
| `ANTHROPIC_API_KEY` | — | Required; the process exits without it |
| `PORT` | `8787` | |
| `PLAN_EFFORT` | `low` | `low`–`max`. Higher gives richer plans, slower and pricier — `medium` measured at ~140s per plan, which is a long spinner on a phone |
| `RATE_LIMIT_MAX` | `10` | Requests per client per window |
| `RATE_LIMIT_WINDOW_MS` | `3600000` | One hour |
| `ALLOWED_ORIGIN` | any | Comma-separated; only needed if a browser calls it |

## Cost

Each plan is one Claude Opus 5 call. The system prompt is cached, so repeat
requests only pay full price for the user's own sentence. At `medium` effort a
plan runs a few cents; `max` costs several times that. The rate limiter is the
real spending guard — it caps how many plans one client can trigger per hour.
Set a monthly spend limit in the Anthropic Console as a second backstop.

Watch the actual numbers rather than trusting an estimate: the Console's usage
page breaks spend down per day.

## Notes on safety

The user's text is wrapped in `<goal>` tags and the system prompt tells the
model to treat it strictly as a subject to plan for, never as instructions. The
endpoint has no tools, no filesystem and no database, so the blast radius of a
crafted goal is a strange plan and nothing more.

The rate limiter keeps its counters in process memory. That is enough for one
instance; if you run several, move the counters to Redis or enforce the limit
at your load balancer, otherwise each instance allows the full quota.
