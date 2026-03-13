# ShipDesk — Product Requirements Document

---

## Product Overview

**ShipDesk** is a unified web dashboard for solo vibe coders. Instead of jumping between GitHub, Vercel, Stripe, Railway, and Resend while building, everything lives in one place. You open ShipDesk at the start of your day and never leave.

**One sentence:** ShipDesk is the home base for solo developers who build with AI coding tools like Claude Code and Cursor.

---

## The Problem

Solo vibe coders manage 6-10 different tools while building:
- GitHub to check commits and PRs
- Vercel to check deployments
- Stripe to check revenue
- Railway to check backend deployments
- Resend to check emails
- Notion or Notes for planning and brainstorming
- A separate todo app for tasks
- Supabase dashboard for the database

Every context switch breaks flow. There is no single place that shows everything about your project at once.

---

## The Solution

ShipDesk connects all your tools and shows everything in one dashboard. You manage tasks, track deployments, monitor revenue, plan features, and get AI-powered daily summaries — without switching tabs.

---

## Target User

Solo developers and indie hackers who:
- Build web apps using Claude Code, Cursor, or Windsurf
- Manage 1-5 personal SaaS projects
- Follow #buildinpublic and #vibecoding on Twitter/X
- Are tired of context-switching between dashboards

**Not for:** Enterprise teams, non-technical founders, large engineering orgs (yet).

---

## Core Action

Connect your tools once → see everything about your project in one place → stay in flow state.

---

## Inspiration

- **Linear** — clean sidebar UI, keyboard-first, fast
- **Vercel Dashboard** — deployment visibility done right
- **Notion** — flexible planning and notes
- **Raycast** — everything in one place, built for developers

---

## V1 Features

### 1. Dashboard Home
The "morning briefing" for your project. Overview cards showing:
- Active task count and next due task
- Latest deployment status (success/failed)
- Current MRR snapshot from Stripe
- Recent GitHub commits (last 3)
- AI summary card (Pro only)

### 2. Tasks
Todo list built for developers:
- Create tasks with title, priority (High / Medium / Low), and due date
- Check off completed tasks
- Filter by priority or due date
- Global view (all projects) and per-project view

### 3. Planning
Two-tab section for thinking and documenting:
- **PRD tab** — Markdown editor for writing product requirements. Saves per project.
- **Brainstorm tab** — Freeform scratchpad. Autosaves every 30 seconds.

### 4. Roadmap
Visual kanban-style timeline:
- Three columns: Planned → In Progress → Shipped
- Add roadmap items with title and target date
- Click item to move between columns

### 5. Connections (Integration Hub)
One place to connect all tools:
- GitHub (OAuth or API key)
- Vercel (API key)
- Stripe (API key)
- Railway (API key)
- Resend (API key)
- "Test connection" button per integration
- Connected integrations show green badge

### 6. Analytics
Traffic and usage stats:
- Page views and unique visitors
- Signup count over time
- Simple line chart — last 30 days

### 7. Revenue
Stripe data in plain English:
- Current MRR
- MRR growth vs last month
- Recent payments list
- Churn rate

### 8. Deployments
Full deployment history:
- Vercel and Railway deploys in one list
- Status badge (success / failed / building)
- Timestamp, duration, preview URL

### 9. AI Daily Summary (Pro only)
Powered by Claude API (claude-haiku):
- Collects: recent commits, deploy status, task count, MRR
- Generates: "Here's what changed today and your top 3 priorities"
- Refresh button to regenerate
- Shows on Dashboard home

---

## V2 Parking Lot

- Team features (shared workspace, invite teammates — paid only, no free team tier)
- Desktop app (Electron wrapper)
- VS Code / Cursor extension
- Mobile app
- Inbox (unified notifications from all tools)
- Live error logs from production
- Custom dashboard widgets
- Public roadmap page for users to vote on features
- Changelog generator from GitHub commits

---

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 14 (App Router) | Industry standard for SaaS. Claude Code knows it cold. |
| Language | TypeScript (strict) | Type safety prevents bugs in integration code. |
| Styling | Tailwind CSS + shadcn/ui | Clean, professional components out of the box. |
| Database | Supabase (PostgreSQL) | Familiar, powerful, real-time capable, great dashboard. |
| Auth | Supabase Auth | Built into Supabase. Email, Google, GitHub OAuth. No extra config. |
| AI | Anthropic Claude API (claude-haiku) | Fast and cheap. Perfect for daily summaries. |
| Payments | Stripe | Industry standard subscription billing. |
| Deployment | Vercel | One-click from GitHub. Free tier works to start. |
| Package manager | npm | Standard, fewest issues. |

**Note:** ShipFast uses MongoDB + NextAuth. Both will be removed and replaced with Supabase in Phase A.

---

## Design

- **Theme:** Dark mode default, custom blue accent color palette
- **Layout:** Fixed sidebar (left) + main content area
- **Sidebar order:** Dashboard → Tasks → Planning → Roadmap → Analytics → Revenue → Deployments → Connections
- **Top bar:** Project switcher dropdown + user avatar + settings icon
- **Component library:** shadcn/ui for consistent, professional UI

---

## Project System

- Users can create multiple projects
- **Global view:** Aggregated data across all projects
- **Per-project view:** All sections filtered to one project
- Project switcher in the top bar

---

## Auth

Users sign in with:
- Email + password (Supabase Auth)
- Google OAuth (Supabase Auth)
- GitHub OAuth (Supabase Auth)

---

## Pricing

| Tier | Price | Features |
|---|---|---|
| Free | $0 | 1 project, Tasks + Planning + Roadmap. No integrations. No AI. |
| Pro | $19/mo | Unlimited projects, all integrations, AI daily summary |
| Team | TBD — V2 | Shared workspace, teammates (paid only — no free team tier) |

---

## Supabase Database Schema

### profiles
```sql
id          uuid references auth.users primary key
email       text
full_name   text
avatar_url  text
stripe_customer_id text
stripe_subscription_id text
subscription_status text default 'free'
created_at  timestamp with time zone default now()
```

### projects
```sql
id          uuid default gen_random_uuid() primary key
user_id     uuid references profiles(id) on delete cascade
name        text not null
description text
color       text default '#3b82f6'
created_at  timestamp with time zone default now()
```

### tasks
```sql
id          uuid default gen_random_uuid() primary key
user_id     uuid references profiles(id) on delete cascade
project_id  uuid references projects(id) on delete cascade
title       text not null
priority    text check (priority in ('high', 'medium', 'low')) default 'medium'
status      text check (status in ('todo', 'completed')) default 'todo'
due_date    date
created_at  timestamp with time zone default now()
```

### planning
```sql
id          uuid default gen_random_uuid() primary key
user_id     uuid references profiles(id) on delete cascade
project_id  uuid references projects(id) on delete cascade
prd_content text default ''
brainstorm_content text default ''
updated_at  timestamp with time zone default now()
```

### roadmap_items
```sql
id          uuid default gen_random_uuid() primary key
user_id     uuid references profiles(id) on delete cascade
project_id  uuid references projects(id) on delete cascade
title       text not null
status      text check (status in ('planned', 'in-progress', 'shipped')) default 'planned'
target_date date
created_at  timestamp with time zone default now()
```

### integrations
```sql
id          uuid default gen_random_uuid() primary key
user_id     uuid references profiles(id) on delete cascade
service     text not null
api_key     text
access_token text
metadata    jsonb
connected   boolean default false
created_at  timestamp with time zone default now()
```

---

## File Structure

```
shipdesk/
├── CLAUDE.md
├── plan.md
├── package.json
├── .env.local                              # Never commit
├── middleware.ts                           # Supabase auth middleware
├── app/
│   ├── layout.tsx                          # Root layout
│   ├── page.tsx                            # Landing page
│   ├── auth/
│   │   ├── login/page.tsx                  # Login page
│   │   ├── signup/page.tsx                 # Signup page
│   │   └── callback/route.ts              # OAuth callback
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
│       │   ├── github/route.ts
│       │   ├── vercel/route.ts
│       │   ├── stripe-data/route.ts
│       │   ├── railway/route.ts
│       │   └── resend/route.ts
│       └── ai/
│           └── summary/route.ts
├── components/
│   ├── ui/                                 # shadcn/ui components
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
│   │   ├── client.ts                       # Browser Supabase client
│   │   ├── server.ts                       # Server Supabase client
│   │   └── middleware.ts                   # Auth middleware helper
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
