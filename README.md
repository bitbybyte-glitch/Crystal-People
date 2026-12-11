# Crystal People (Lite)

A React + Vite + Tailwind CSS employee performance check-in prototype.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

## Structure

- `src/features/auth`: demo role-selection login
- `src/features/manager`: manager dashboard, roster, reviews, AI coach and HR assistant
- `src/features/employee`: employee review timeline and AI summary
- `src/components`: shared UI components
- `src/data`: seed employees, reviews and architecture snippets
- `src/services`: server-side AI endpoint client
- `src/utils`: review calculations and date formatting

## Important security notes

- The supplied application used localStorage for review persistence. This refactor keeps that demo behavior.
- The Supabase SQL policy in the original prototype allowed unrestricted access. Do not use that policy in production; configure Supabase Auth and restrictive Row Level Security policies.
- Gemini calls now target `VITE_AI_API_URL` (default `/api/ai`). Implement that endpoint with a Supabase Edge Function or trusted server and store the Gemini API key there. Never expose the Gemini API key in frontend code.
- The role picker is demo-only and is not authentication or authorization.
