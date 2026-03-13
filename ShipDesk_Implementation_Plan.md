# ShipDesk — Implementation Plan

---

## Rules Before You Start

- Every phase ends with a **TEST**. If the test fails, fix it before moving on.
- Never combine more than one major feature per phase.
- Start a **fresh Claude Code session** for each phase (type `/clear` or open a new terminal).
- Update `CLAUDE.md` "Current Status" after completing each phase.
- Run `npm run dev` after every major change to catch errors early.
- Never commit `.env.local`.

---

## Phase A: Project Setup & Foundation

```
- [ ] Remove MongoDB and Mongoose from ShipFast:
      npm uninstall mongodb mongoose @auth/mongodb-adapter
- [ ] Remove NextAuth:
      npm uninstall next-auth
- [ ] Install Supabase:
      npm install @supabase/supabase-js @supabase/ssr
- [ ] Install shadcn/ui:
      npx shadcn-ui@latest init
- [ ] Install additional dependencies:
      npm install @anthropic-ai/sdk stripe
- [ ] Create CLAUDE.md in project root
- [ ] Create plan.md in project root
- [ ] Set up .env.local:
      NEXT_PUBLIC_SUPABASE_URL=
      NEXT_PUBLIC_SUPABASE_ANON_KEY=
      SUPABASE_SERVICE_ROLE_KEY=
      ANTHROPIC_API_KEY=
      STRIPE_SECRET_KEY=
      STRIPE_WEBHOOK_SECRET=
      NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
      NEXT_PUBLIC_APP_URL=http://localhost:3000
- [ ] Create lib/supabase/client.ts (browser client)
- [ ] Create lib/supabase/server.ts (server client)
- [ ] Create middleware.ts for Supabase auth session refresh
- [ ] Strip all ShipFast demo pages and components
- [ ] Run npm run dev — confirm no errors
```

**TEST:** Dev server runs at localhost:3000 with no TypeScript or import errors.
**Estimated time:** 20-30 minutes

---

## Phase B: Supabase Database Setup

```
- [ ] In Supabase dashboard, create new project called "shipdesk"
- [ ] Run these SQL migrations in Supabase SQL editor (in order):

      -- profiles table
      create table profiles (
        id uuid references auth.users primary key,
        email text,
        full_name text,
        avatar_url text,
        stripe_customer_id text,
        stripe_subscription_id text,
        subscription_status text default 'free',
        created_at timestamp with time zone default now()
      );

      -- projects table
      create table projects (
        id uuid default gen_random_uuid() primary key,
        user_id uuid references profiles(id) on delete cascade,
        name text not null,
        description text,
        color text default '#3b82f6',
        created_at timestamp with time zone default now()
      );

      -- tasks table
      create table tasks (
        id uuid default gen_random_uuid() primary key,
        user_id uuid references profiles(id) on delete cascade,
        project_id uuid references projects(id) on delete cascade,
        title text not null,
        priority text check (priority in ('high', 'medium', 'low')) default 'medium',
        status text check (status in ('todo', 'completed')) default 'todo',
        due_date date,
        created_at timestamp with time zone default now()
      );

      -- planning table
      create table planning (
        id uuid default gen_random_uuid() primary key,
        user_id uuid references profiles(id) on delete cascade,
        project_id uuid references projects(id) on delete cascade,
        prd_content text default '',
        brainstorm_content text default '',
        updated_at timestamp with time zone default now()
      );

      -- roadmap_items table
      create table roadmap_items (
        id uuid default gen_random_uuid() primary key,
        user_id uuid references profiles(id) on delete cascade,
        project_id uuid references projects(id) on delete cascade,
        title text not null,
        status text check (status in ('planned', 'in-progress', 'shipped')) default 'planned',
        target_date date,
        created_at timestamp with time zone default now()
      );

      -- integrations table
      create table integrations (
        id uuid default gen_random_uuid() primary key,
        user_id uuid references profiles(id) on delete cascade,
        service text not null,
        api_key text,
        access_token text,
        metadata jsonb,
        connected boolean default false,
        created_at timestamp with time zone default now()
      );

- [ ] Enable Row Level Security (RLS) on all tables
- [ ] Add RLS policies (users can only see their own data):

      -- Example for tasks (repeat for all tables):
      alter table tasks enable row level security;
      create policy "Users can only access their own tasks"
        on tasks for all using (auth.uid() = user_id);

- [ ] Enable Google OAuth in Supabase Auth settings
- [ ] Enable GitHub OAuth in Supabase Auth settings
- [ ] Create a trigger to auto-create profile on signup:

      create or replace function handle_new_user()
      returns trigger as $$
      begin
        insert into profiles (id, email, full_name, avatar_url)
        values (
          new.id,
          new.email,
          new.raw_user_meta_data->>'full_name',
          new.raw_user_meta_data->>'avatar_url'
        );
        return new;
      end;
      $$ language plpgsql security definer;

      create trigger on_auth_user_created
        after insert on auth.users
        for each row execute procedure handle_new_user();
```

**TEST:** Tables exist in Supabase. RLS is enabled on all tables. Trigger exists.
**Estimated time:** 20-30 minutes

---

## Phase C: Auth (Login, Signup, OAuth)

```
- [ ] Create app/auth/login/page.tsx
      - Email + password login form
      - "Continue with Google" button
      - "Continue with GitHub" button
      - Link to signup page
- [ ] Create app/auth/signup/page.tsx
      - Email + password signup form
      - "Continue with Google" button
      - "Continue with GitHub" button
      - Link to login page
- [ ] Create app/auth/callback/route.ts
      - Handles OAuth redirect from Supabase
- [ ] Update middleware.ts to:
      - Redirect unauthenticated users to /auth/login
      - Redirect authenticated users away from /auth/* to /dashboard
- [ ] Test email signup creates a profile row in Supabase
- [ ] Test Google OAuth flow end to end
- [ ] Test GitHub OAuth flow end to end
```

**TEST:** Can sign up with email. Can sign in with Google. Can sign in with GitHub. Unauthenticated users are redirected to login. Authenticated users are redirected to dashboard.
**Estimated time:** 30-45 minutes

---

## Phase D: Core Layout & Sidebar

```
- [ ] Install shadcn/ui components needed:
      npx shadcn-ui@latest add button card badge dialog dropdown-menu separator avatar
- [ ] Build app/layout.tsx — root layout with sidebar + main content area
- [ ] Build components/layout/Sidebar.tsx:
      - Fixed left sidebar
      - Navigation items with icons (use lucide-react):
        Dashboard, Tasks, Planning, Roadmap,
        Analytics, Revenue, Deployments, Connections
      - Active page highlighted
      - User avatar + name at bottom with logout button
- [ ] Build components/layout/TopBar.tsx:
      - Project switcher dropdown (placeholder for now)
      - User avatar
- [ ] Apply custom blue color scheme in tailwind.config.ts
- [ ] Dark mode as default in globals.css
- [ ] Create empty placeholder page.tsx for all 8 sections
- [ ] Wrap all dashboard routes in auth check
```

**TEST:** After login, see sidebar with 8 items. Active item highlights. Can navigate between all sections. Dark mode shows correctly.
**Estimated time:** 45-60 minutes

---

## Phase E: Project System

```
- [ ] Create app/api/projects/route.ts:
      GET — fetch all projects for current user
      POST — create new project
      DELETE — delete project by id
- [ ] All routes use Supabase server client and check auth
- [ ] Build components/shared/ProjectSwitcher.tsx:
      - Dropdown in TopBar
      - Lists all user projects
      - "All Projects" option at top
      - "New Project" button at bottom
      - Creates project modal (name + color picker)
- [ ] Store selected project ID in React context or Zustand
- [ ] Selected project persists in localStorage
- [ ] All subsequent data fetches filter by selected project_id (or null for global)
```

**TEST:** Can create a project. Can switch between projects. "All Projects" shows aggregated view. Selected project persists on page refresh.
**Estimated time:** 30-45 minutes

---

## Phase F: Tasks

```
- [ ] Create app/api/tasks/route.ts:
      GET — fetch tasks (filter by project_id if provided)
      POST — create task
      PATCH — update task (status, priority, title, due_date)
      DELETE — delete task
- [ ] Build tasks/page.tsx
- [ ] Build components/tasks/TaskList.tsx:
      - Filter bar: All / High / Medium / Low / Due Today / Completed
      - Inline "Add task" form at top (title + priority + due date)
      - Sorted: incomplete first by due date, completed at bottom
- [ ] Build components/tasks/TaskItem.tsx:
      - Checkbox to toggle complete (strikethrough when done)
      - Priority badge (red=high, yellow=medium, blue=low)
      - Due date display (red if overdue)
      - Delete button on hover
- [ ] Build components/shared/EmptyState.tsx (reusable)
```

**TEST:** Can create a task with title, priority, and due date. Can complete it (strikethrough). Can delete it. Filters work. Overdue tasks show red.
**Estimated time:** 45-60 minutes

---

## Phase G: Planning (PRD + Brainstorm)

```
- [ ] Create app/api/planning/route.ts:
      GET — fetch planning doc for current project
      POST — upsert (create or update) planning doc
- [ ] Build planning/page.tsx with two tabs: "PRD" and "Brainstorm"
- [ ] Build components/planning/PRDEditor.tsx:
      - Markdown textarea
      - Save button
      - "Last saved" timestamp
      - Loads content from Supabase on mount
- [ ] Build components/planning/BrainstormPad.tsx:
      - Freeform textarea
      - Autosaves to Supabase every 30 seconds
      - "Saving..." / "Saved ✓" indicator
- [ ] Content is scoped per project (different content per project)
```

**TEST:** Write PRD content, refresh page, content is still there. Switch projects, different content loads. Brainstorm saves automatically without clicking.
**Estimated time:** 30-45 minutes

---

## Phase H: Roadmap

```
- [ ] Create app/api/roadmap/route.ts:
      GET — fetch roadmap items for current project
      POST — create roadmap item
      PATCH — update status or title
      DELETE — delete item
- [ ] Build roadmap/page.tsx
- [ ] Build components/roadmap/RoadmapBoard.tsx:
      - Three columns: Planned | In Progress | Shipped
      - Each column shows items sorted by target_date
      - "Add item" button per column (inline form: title + target date)
      - Click item to cycle status: planned → in-progress → shipped
      - Item count badge on each column header
```

**TEST:** Can add a roadmap item in Planned column. Can click it to move to In Progress. Can move to Shipped. Items persist on refresh.
**Estimated time:** 30-45 minutes

---

## Phase I: Connections Hub

```
- [ ] Create app/api/integrations/save/route.ts:
      POST — save/update integration API key for a service
      DELETE — disconnect integration
- [ ] Build connections/page.tsx
- [ ] Build components/connections/ConnectionCard.tsx:
      - Service name + logo
      - Connected/disconnected status badge
      - API key input field (password type, masked)
      - Save button
      - "Test Connection" button — calls the service API and shows success/error
      - Disconnect button when connected
- [ ] Services to show:
      GitHub, Vercel, Stripe, Railway, Resend
- [ ] API keys stored in integrations table in Supabase
- [ ] Never expose full API key after saving (show last 4 chars only)
```

**TEST:** Can enter a GitHub API key, save it, see it masked. Test Connection shows success or error. Disconnect removes it. Page refresh shows connected state.
**Estimated time:** 45-60 minutes

---

## Phase J: GitHub Integration

```
- [ ] Build lib/integrations/github.ts:
      fetchRecentCommits(token) — last 10 commits across all repos
      fetchOpenPRs(token) — open pull requests
- [ ] Create app/api/integrations/github/route.ts:
      GET — fetch and return GitHub data using stored token
- [ ] Dashboard home shows:
      - Last 3 commits (message, repo, time ago, author avatar)
      - Open PR count badge
- [ ] Graceful fallback: if not connected, show "Connect GitHub in Connections"
```

**TEST:** After connecting GitHub token, Dashboard shows real commits from your repos.
**Estimated time:** 30-45 minutes

---

## Phase K: Vercel + Railway Deployments

```
- [ ] Build lib/integrations/vercel.ts:
      fetchDeployments(token) — last 20 deployments with status, url, duration
- [ ] Build lib/integrations/railway.ts:
      fetchDeployments(token) — last 20 deployments with status
- [ ] Create app/api/integrations/vercel/route.ts
- [ ] Create app/api/integrations/railway/route.ts
- [ ] Build deployments/page.tsx:
      - Combined list from Vercel + Railway sorted by date
      - Each row: service badge, status badge, project name, time ago, duration, preview URL
      - Status colors: green=success, red=failed, yellow=building
- [ ] Dashboard card: latest deploy status from either service
```

**TEST:** Deployments page shows real deploy history after connecting Vercel API key.
**Estimated time:** 30-45 minutes

---

## Phase L: Revenue (Stripe Data)

```
- [ ] Build lib/integrations/stripe.ts:
      fetchMRR(key) — calculate MRR from active subscriptions
      fetchRecentPayments(key) — last 10 payments with amount, customer, date
      fetchChurnRate(key) — cancelled subscriptions this month vs last month
- [ ] Create app/api/integrations/stripe-data/route.ts
- [ ] Build revenue/page.tsx:
      - MRR card (large number, prominent)
      - MRR growth % badge (green if positive, red if negative)
      - Recent payments table (customer, amount, date, status)
      - Churn rate card
- [ ] Dashboard card: MRR snapshot
- [ ] Graceful fallback if Stripe not connected
```

**TEST:** Revenue page shows real Stripe MRR and recent payments after connecting Stripe secret key.
**Estimated time:** 30-45 minutes

---

## Phase M: AI Daily Summary (Pro only)

```
- [ ] Create app/api/ai/summary/route.ts:
      - Check user is on Pro tier (check subscription_status in profiles)
      - Collect context:
        * Recent GitHub commits (from Phase J)
        * Latest deploy status (from Phase K)
        * Incomplete task count and next due task
        * Current MRR (from Phase L)
      - Build prompt for claude-haiku:
        "You are a helpful assistant for a solo software developer.
         Based on this data: [context], write a 2-3 sentence summary
         of their project status and list their top 3 priorities for today.
         Be concise and actionable."
      - Stream response back using Anthropic SDK
- [ ] Build components/dashboard/AISummaryCard.tsx:
      - Shows AI-generated summary text
      - "Refresh" button to regenerate
      - Loading spinner while generating
      - "Upgrade to Pro" prompt if on Free tier
- [ ] Place AISummaryCard on dashboard/page.tsx
```

**TEST:** On Pro account with GitHub + Stripe connected, Dashboard shows a real AI summary with actionable priorities. Refresh generates a new one.
**Estimated time:** 30-45 minutes

---

## Phase N: Stripe Billing

```
- [ ] Set up Stripe product in Stripe dashboard:
      Product name: ShipDesk Pro
      Price: $19/mo recurring
- [ ] Create app/api/stripe/checkout/route.ts:
      POST — create Stripe checkout session for Pro upgrade
- [ ] Create app/api/stripe/webhook/route.ts:
      - Handle checkout.session.completed → update subscription_status to 'pro'
      - Handle customer.subscription.deleted → update to 'free'
      - Update profiles table in Supabase via service role client
- [ ] Add "Upgrade to Pro" button in sidebar (for free users)
- [ ] Gate these features behind Pro check:
      - Creating more than 1 project (Free = 1 project max)
      - All integrations (Connections page locked on Free)
      - AI Daily Summary
- [ ] Show upgrade prompt banner on locked features
- [ ] Add billing portal link in user settings for managing subscription
```

**TEST:** Free user sees upgrade prompts. After Stripe checkout, subscription_status updates to 'pro' and all features unlock immediately.
**Estimated time:** 45-60 minutes

---

## Phase O: Analytics

```
- [ ] Analytics page: page views + signups over last 30 days
- [ ] Source: Vercel Analytics API if Vercel is connected
- [ ] Install recharts: npm install recharts
- [ ] Build analytics/page.tsx:
      - Line chart: page views over 30 days
      - Line chart: signups over 30 days
      - Date range selector: 7d / 30d / 90d
- [ ] Fallback empty state: "Connect Vercel in Connections to see analytics"
```

**TEST:** Analytics page shows chart. With Vercel connected shows real data. Without connection shows helpful empty state.
**Estimated time:** 30 minutes

---

## Phase P: Polish & Deploy

```
- [ ] Build components/shared/LoadingSkeleton.tsx (reusable skeleton loader)
- [ ] Add loading skeletons on every section while data fetches
- [ ] Add empty states for every section:
      Tasks: "No tasks yet — add your first one above"
      Planning: "Start writing your PRD here..."
      Roadmap: "No items yet — add your first feature"
      Deployments: "Connect Vercel or Railway to see deployments"
      Revenue: "Connect Stripe to see revenue data"
      Analytics: "Connect Vercel to see analytics"
- [ ] Error states with actionable messages:
      "Could not fetch GitHub data — check your API key in Connections"
- [ ] Consistent padding and spacing (use gap-4, p-4, p-6 system)
- [ ] Proper hover states on all buttons and interactive elements
- [ ] Smooth transitions on sidebar navigation (transition-colors duration-150)
- [ ] Mobile responsive check at 375px (sidebar collapses to hamburger menu)
- [ ] Run npm run build — fix ALL TypeScript errors before deploying
- [ ] Run npm run lint — fix all lint errors
- [ ] Push to GitHub
- [ ] Connect GitHub repo to Vercel
- [ ] Set all environment variables in Vercel dashboard
- [ ] Deploy and verify live URL works end to end
```

**TEST:** App is live on Vercel URL. All 8 sections load. No console errors. Works on mobile. npm run build passes.
**Estimated time:** 60-90 minutes

---

## Execution Prompts

### Setup Prompt (paste once at the very beginning)

```
I'm building ShipDesk — a unified dashboard for solo vibe coders that replaces
GitHub, Vercel, Stripe, Railway, and Resend tabs with one place.

Read my CLAUDE.md carefully before doing anything else. It has all the rules,
tech stack, and constraints for this project.

Here is my full file structure:
[PASTE FILE STRUCTURE FROM PRD]

Confirm you understand the project completely. Then complete Phase A:

1. Remove MongoDB, Mongoose, @auth/mongodb-adapter from package.json and uninstall them
2. Remove next-auth and uninstall it
3. Install: @supabase/supabase-js @supabase/ssr @anthropic-ai/sdk stripe
4. Initialize shadcn/ui with: npx shadcn-ui@latest init (use default config, dark mode)
5. Create lib/supabase/client.ts and lib/supabase/server.ts
6. Create middleware.ts for Supabase auth session refresh
7. Create CLAUDE.md in the project root with the content from my instructions
8. Create plan.md in the project root
9. Set up .env.local with all required placeholder variables
10. Strip all ShipFast demo pages but keep the folder structure
11. Run npm run dev — show me the result

Do not build any UI yet. Setup and cleanup only.
```

---

### Per-Phase Prompt (use at the start of every phase)

```
I'm continuing work on ShipDesk.

Status: Phase [PREVIOUS] is complete. Starting Phase [CURRENT].

Completed phases so far:
[List completed phases]

Here are this phase's tasks:
[PASTE EXACT PHASE CHECKLIST FROM THIS PLAN]

Rules for this session:
- Do NOT touch or modify files from previous phases unless fixing a direct bug
- Run npm run dev after each major change to verify nothing broke
- If you hit an error, fix it completely before moving to the next task
- Show me the result after each task so I can verify before you continue
- If you are unsure about anything, ask me before proceeding

Start with task 1 now.
```

---

### Recovery Prompt (when something breaks)

```
Something is broken. Do not make any new changes until this is fixed.

Error message:
[PASTE EXACT ERROR]

What I was trying to do when it broke:
[DESCRIBE THE TASK]

What was working correctly before this:
[DESCRIBE WHAT WORKED]

Please:
1. Explain what caused this error
2. Fix ONLY this specific error
3. Do not change anything else that is currently working
4. Run npm run dev after the fix to confirm it is resolved
```

---

### Polish Prompt (after all features are working)

```
ShipDesk is functionally complete. Now make it production-quality:

1. Add loading skeleton states on every section while data fetches
2. Add helpful empty states for every section with clear next steps
3. Add error states with actionable messages (not just "Error occurred")
4. Consistent padding and spacing throughout using Tailwind gap-4/p-4/p-6
5. Smooth hover states on all buttons and interactive elements
6. Sidebar navigation transitions (transition-colors duration-150)
7. Mobile responsive at 375px — sidebar becomes hamburger menu
8. Run npm run build and fix every TypeScript error
9. Run npm run lint and fix every lint warning

Do NOT change any functionality. UX and visual polish only.
Show me each change before moving to the next one.
```

---

## Pre-Launch Checklist

```
AUTH
- [ ] Email signup creates profile in Supabase
- [ ] Google OAuth works end to end
- [ ] GitHub OAuth works end to end
- [ ] Unauthenticated users redirected to login
- [ ] Logout works correctly

CORE FEATURES
- [ ] Projects can be created, switched, and deleted
- [ ] Tasks create, complete, prioritize, and delete correctly
- [ ] Planning saves PRD and brainstorm content per project
- [ ] Roadmap items add and move between columns
- [ ] All sections show correct empty states

INTEGRATIONS
- [ ] Connections page shows all 5 services
- [ ] GitHub integration shows real commits on dashboard
- [ ] Vercel deployments show on deployments page
- [ ] Stripe revenue shows on revenue page

BILLING
- [ ] Free tier limits work (1 project max, no integrations)
- [ ] Upgrade flow completes via Stripe checkout
- [ ] Pro features unlock immediately after payment
- [ ] Stripe webhook updates Supabase profile correctly

AI
- [ ] AI summary generates on Pro dashboard
- [ ] Free users see upgrade prompt instead

QUALITY
- [ ] npm run build passes with zero errors
- [ ] npm run lint passes with zero warnings
- [ ] No console errors in browser on any page
- [ ] App works on mobile at 375px width
- [ ] .env.local is in .gitignore

DEPLOYMENT
- [ ] All environment variables set in Vercel dashboard
- [ ] Live Vercel URL loads correctly
- [ ] Auth works on production URL (not just localhost)
- [ ] Supabase OAuth redirect URLs updated to production URL
```

---

## Update CLAUDE.md After Each Phase

After completing each phase, update the Current Status section:

```markdown
## Current Status
- Phase: [CURRENT LETTER] complete
- Completed: A (Setup), B (Database), C (Auth), D (Layout)...
- In Progress: E (Projects)
- Blocked: [Any blockers, or "Nothing"]
```

This is critical. It prevents Claude Code from redoing completed work in future sessions.
