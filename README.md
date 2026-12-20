# Design Hive 2.0 — Creative Business OS

Bilingual (`EN` LTR / `AR` RTL) Creative Business Operating System with local-first persistence, Google Sign-In via Supabase Auth, and per-user encrypted private file storage (`private-vault`).

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your Supabase project URL and anon key:
   ```bash
   cp .env.example .env
   ```
3. Run the SQL in `supabase/schema.sql` inside your Supabase SQL Editor, and enable **Google** under **Authentication -> Providers**.
4. Start locally:
   ```bash
   npm run dev
   ```
