Snapchat Audience Builder

Tech
- Next.js 14 App Router
- Neon Postgres + Drizzle ORM
- Upstash Redis cache (read-through) with simple logger timing
- shadcn/ui + TailwindCSS
- Valtio client state to avoid unnecessary rerenders

Setup
1) pnpm install
2) Initialize shadcn (optional, components already included)
   - pnpm dlx shadcn@latest init
   - pnpm dlx shadcn@latest add "button input label select checkbox separator badge switch scroll-area popover command dialog"
3) Create database tables and seed:
   - Ensure DATABASE_URL in .env.local
   - Run migrations (use your preferred approach) and then:
   - pnpm seed
4) Run dev: pnpm dev

Caching strategy
- Try Redis first. If miss, fetch from Neon via Drizzle, then set Redis with TTL.
- You can swap to drizzle upstashCache when using drizzle HTTP driver cache layer.

Server Actions
- getAudienceOptions loads options server-side and passes to AudienceForm as props.
- AudienceForm posts via server action with current client store values.

Logging
- logger.time wraps Redis and DB calls, logging durations in ms and errors.

Notes
- Replace .env.local with your real credentials.
- This starter stores option lists in Redis for 6h.
