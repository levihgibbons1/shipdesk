# SHIPDESK

## What This Project Is
ShipDesk is a unified web dashboard for solo vibe coders. The core problem:
developers building with Claude Code, Cursor, or Windsurf constantly switch
between GitHub, Vercel, Stripe, Railway, and Resend just to understand the
state of their project. ShipDesk connects everything into one place so they
never leave.

Think: Linear meets Vercel Dashboard meets Notion — built specifically for
solo indie hackers, not enterprise teams.

**Core value prop:** Connect your tools once → see everything → stay in flow.

---

## Target User
Solo developers who:
- Build SaaS apps using AI coding tools (Claude Code, Cursor, Windsurf)
- Manage 1-5 personal projects simultaneously
- Follow #buildinpublic and #vibecoding on Twitter/X
- Are tired of switching between 10 different dashboards

---

## Tech Stack
- **Framework:** Next.js 14 with App Router — TypeScript strict mode
- **Styling:** Tailwind CSS + shadcn/ui — dark mode default, custom blue palette
- **Database:** Supabase (PostgreSQL) — all app data stored here
- **Auth:** Supabase Auth — Email, Google OAuth, GitHub OAuth
- **AI:** Anthropic Claude API using claude-haiku model (fast + cheap)
- **Payments:** Stripe — $19/mo Pro subscription
- **Deployment:** Vercel
- **Package manager:** npm only

**IMPORTANT:** This project does NOT use MongoDB, Mongoose, or NextAuth.
Those were removed from the ShipFast base. Everything uses Supabase.

---

## Environment Variables Required
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```
Never commit .env.local. Never hardcode secrets in code.

---

## Supabase Architecture

### Client Usage Rules
- **Browser components:** import from `@/lib/supabase/client`
- **Server components and API routes:** import from `@/lib/supabase/server`
- **Webhooks (Stripe):** use service role client from `@/lib/supabase/server`
- Never use the service role key in browser-side code

### Row Level Security
ALL tables have RLS enabled. Every table has a policy:
`auth.uid() = user_id`
This means users can ONLY see their own data. Never bypass this.

### Database Tables
1. **profiles** — user account + Stripe subscription info
2. **projects** — user's projects (e.g. "ShipDesk", "MyOtherApp")
3. **tasks** — todos with priority (high/medium/low) and due dates
4. **planning** — PRD + brainstorm content per project
5. **roadmap_items** — feature roadmap with status (planned/in-progress/shipped)
6. **integrations** — encrypted API keys for GitHub, Vercel, Stripe, Railway, Resend

### Auth Flow
1. User signs up → Supabase creates auth.users record
2. Database trigger auto-creates profiles row
3. middleware.ts refreshes session on every request
4. API routes use server Supabase client to verify auth
5. Unauthenticated requests to /dashboard/* redirect to /auth/login

---

## Project System
- Users can own multiple projects
- **Global view:** no project_id filter — shows all data across all projects
- **Per-project view:** filters all queries by selected project_id
- Selected project stored in React context, persisted in localStorage
- Free tier: 1 project max. Pro tier: unlimited projects.

---

## Sidebar Navigation (exact order, do not change)
1. Dashboard — overview cards + AI summary
2. Tasks — todo list with priorities and due dates
3. Planning — PRD editor + brainstorm scratchpad (two tabs)
4. Roadmap — kanban: Planned / In Progress / Shipped
5. Analytics — traffic and signup charts
6. Revenue — Stripe MRR and payments
7. Deployments — Vercel + Railway deploy history
8. Connections — integration hub for all external services

---

## Pricing Tiers & Feature Gates
- **Free:** 1 project max, Tasks + Planning + Roadmap only
  - Integrations page is locked (show upgrade prompt)
  - AI Summary is locked (show upgrade prompt)
  - Creating 2nd project shows upgrade prompt
- **Pro ($19/mo):** Unlimited projects, all integrations, AI daily summary
- **Team (V2 only):** Not built yet — do not add any team features

Check subscription_status in profiles table:
- 'free' = Free tier
- 'pro' = Pro tier (set by Stripe webhook)

---

## Integration Architecture
Each integration follows this exact pattern:
1. User enters API key in Connections page
2. Key saved to integrations table (never log or expose full key)
3. Helper function in /lib/integrations/[service].ts uses key to fetch data
4. API route in /app/api/integrations/[service]/route.ts calls helper
5. Data displayed in relevant dashboard section
6. Always show graceful fallback if integration not connected

Display only last 4 characters of API keys after saving.

---

## File Structure
```
shipdesk/
├── CLAUDE.md                              ← This file
├── plan.md                                ← Implementation plan
├── middleware.ts                          ← Supabase session refresh
├── app/
│   ├── layout.tsx                         ← Root layout with sidebar
│   ├── page.tsx                           ← Public landing page
│   ├── auth/
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── callback/route.ts             ← OAuth redirect handler
│   ├── dashboard/page.tsx
│   ├── tasks/page.tsx
│   ├── planning/page.tsx
│   ├── roadmap/page.tsx
│   ├── analytics/page.tsx
│   ├── revenue/page.tsx
│   ├── deployments/page.tsx
│   ├── connections/page.tsx
│   └── api/
│       ├── projects/route.ts
│       ├── tasks/route.ts
│       ├── planning/route.ts
│       ├── roadmap/route.ts
│       ├── stripe/
│       │   ├── checkout/route.ts
│       │   └── webhook/route.ts
│       ├── integrations/
│       │   ├── save/route.ts             ← Save/delete API keys
│       │   ├── github/route.ts
│       │   ├── vercel/route.ts
│       │   ├── stripe-data/route.ts
│       │   ├── railway/route.ts
│       │   └── resend/route.ts
│       └── ai/
│           └── summary/route.ts
├── components/
│   ├── ui/                               ← shadcn/ui components only
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   └── TopBar.tsx
│   ├── dashboard/
│   │   ├── OverviewCards.tsx
│   │   └── AISummaryCard.tsx
│   ├── tasks/
│   │   ├── TaskList.tsx
│   │   └── TaskItem.tsx
│   ├── planning/
│   │   ├── PRDEditor.tsx
│   │   └── BrainstormPad.tsx
│   ├── roadmap/
│   │   └── RoadmapBoard.tsx
│   ├── connections/
│   │   └── ConnectionCard.tsx
│   └── shared/
│       ├── ProjectSwitcher.tsx
│       ├── EmptyState.tsx
│       └── LoadingSkeleton.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts                     ← createBrowserClient
│   │   └── server.ts                     ← createServerClient
│   ├── integrations/
│   │   ├── github.ts
│   │   ├── vercel.ts
│   │   ├── stripe.ts
│   │   ├── railway.ts
│   │   └── resend.ts
│   └── utils.ts
└── public/
    └── logo.svg
```

---

## Code Style Rules — Follow These Exactly

### TypeScript
- Strict mode enabled — no `any` types allowed
- Every function must have explicit return type
- Use interfaces over types for object shapes
- All database responses must be typed

### Components
- Functional components only — never class components
- async/await only — never .then() chains
- Keep components under 150 lines — split into smaller ones if longer
- File naming: kebab-case (`task-item.tsx`)
- Component naming: PascalCase (`TaskItem`)

### API Routes
- Every route MUST verify auth first:
  ```typescript
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  ```
- Every route MUST have try/catch with proper error response
- Never return raw Supabase errors to the client
- Use proper HTTP status codes (200, 201, 400, 401, 403, 404, 500)

### Supabase Queries
- Always chain `.eq('user_id', user.id)` on queries (RLS backup)
- Always handle the `error` from Supabase responses
- Use server client in API routes and server components
- Use browser client in client components

### Error Handling
- API routes return: `{ error: 'Human readable message' }`
- Client components show toast notifications for errors
- Never show raw error messages or stack traces to users
- Log errors server-side for debugging

### Styling
- Use shadcn/ui components from `/components/ui/` first
- Tailwind utility classes for custom styling
- Dark mode classes use `dark:` prefix
- Custom blue palette defined in tailwind.config.ts
- Consistent spacing: use gap-4, p-4, p-6 — never arbitrary values
- Hover states on all interactive elements

---

## Critical Constraints
- **NEVER** modify working features when adding new ones
- **NEVER** install new npm packages without asking first
- **NEVER** commit .env.local or any secrets
- **NEVER** use MongoDB, Mongoose, or NextAuth — this project uses Supabase
- **NEVER** add team features — that is V2 only
- **ALWAYS** run `npm run dev` after changes to verify nothing broke
- **ALWAYS** handle the case where an integration is not connected (show empty state)
- **ALWAYS** check subscription_status before showing Pro features
- **ALWAYS** start a fresh Claude Code session for each implementation phase

---

## Build & Lint Commands
```bash
npm run dev      # Start development server
npm run build    # Production build (must pass before deploying)
npm run lint     # ESLint check (must pass before deploying)
```

Always run `npm run build` and `npm run lint` before marking any phase complete.

---

## Current Status
- Phase: D complete
- Completed: A (Setup), B (Database), C (Auth), D (Layout & Sidebar)
- In Progress: E (Project System)
- Blocked: Nothing

## Next.js 16 Notes
- Use `proxy.ts` (not `middleware.ts`) — Next.js 16 renamed the convention
- Export function must be named `proxy` (not `middleware`)
- Supabase server client in `lib/supabase/server.ts` is async (awaits cookies())
