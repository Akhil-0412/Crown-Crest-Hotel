# Crown & Crest Wellness Resorts: "Olivia" AI Voice Receptionist

A luxury hotel website for Crown & Crest Wellness Resorts (London, Manchester, Edinburgh) with **Olivia**, an AI voice receptionist guests can talk to from the browser to ask about amenities, check availability and book rooms.

## Architecture

```
Browser (Next.js 16, React 19)
  |  Lenis smooth scroll, Framer Motion, video backgrounds
  |  OliviaWidget  --- GET /api/livekit (token) --->  Next.js route (livekit-server-sdk)
  |        |
  |        +---- WebRTC audio ---->  LiveKit room  <----  Python voice agent (src/voice_server.py)
  |                                                          STT -> LangGraph agent -> TTS, VAD
  |                                                              |
  |                                                              +--> MCP server (src/mcp_server.py): FAQ, rooms, bookings
  +-- /book, /guest pages                                        +--> SQLite (src/database.py), payment portal, email
```

- **Frontend**: Next.js App Router in `src/app` and `src/components` (Tailwind v4, shadcn/ui, lucide icons).
- **Realtime voice**: LiveKit. The frontend mints a room token in `src/app/api/livekit`; the Python worker joins the room as the agent.
- **Backend**: Python (FastMCP tools, LangGraph agent, FastAPI health and payment server in `app.py`).

## Setup

Frontend:

```bash
npm install
npm run dev          # http://localhost:3000
```

Backend (Python 3.10+):

```bash
pip install -r requirements.txt   # or: uv sync
python app.py                     # MCP server, voice worker and FastAPI server
```

Copy your own values into a local `.env` (never commit it).

## Environment variables (names only)

Frontend:
- `LIVEKIT_API_KEY`
- `LIVEKIT_API_SECRET`
- `NEXT_PUBLIC_LIVEKIT_URL`
- `NEXT_PUBLIC_SITE_URL` (optional, absolute site URL used for Open Graph tags; falls back to `https://$VERCEL_PROJECT_PRODUCTION_URL` on Vercel, then `http://localhost:3000` for local dev)

Backend:
- `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`
- `GROQ_API_KEY`, `GROQ_MODEL` (optional)
- `GOOGLE_API_KEY`, `CARTESIA_API_KEY`
- `MCP_SERVER_URL`, `PUBLIC_URL`, `PORT`
- `RESEND_API_KEY`, `RESEND_SENDER_EMAIL`
- `GMAIL_ADDRESS`, `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN`

## Video backgrounds

`src/components/VideoBackground.tsx` renders a cinematic looping video behind a section:

```tsx
<VideoBackground src="/videos/london.mp4" poster="/images/about-lounge.png" alt="London resort" />
```

It lazy-loads the file when the section nears the viewport, plays only while visible, and shows just the poster image when the file is missing, when `prefers-reduced-motion` is set, or on Save-Data / 2G connections. The site works with no videos present.

Generate the clips with the prompts in `docs/veo-prompts.md` (8 s, 1080p, H.264, under about 8 MB each) and save them to `public/videos/`:

| File | Used in | Poster |
| --- | --- | --- |
| `hero-brand.mp4` | Homepage hero | `hero-exterior.png` |
| `london.mp4` | London branch | `about-lounge.png` |
| `manchester.mp4` | Manchester branch | `room-bathroom.png` |
| `edinburgh.mp4` | Edinburgh branch | `hero-exterior.png` |
| `spa.mp4` | Spa & Wellness tile | `spa-pool.png` |
| `suite.mp4` | Crest Sanctuary Suite banner | `room-executive.png` |
| `dining.mp4` | Culinary tile | `dining-restaurant.png` |

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `python app.py` | Run the Python backend |
