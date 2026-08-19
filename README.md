# Novella — Book Discovery Platform

A modern book discovery site: search, genre browsing, AI recommendations, a cover-photo scanner, and a personal reading library.

## Stack

- **Next.js 16 (App Router) + TypeScript** — server routes keep API keys off the client.
- **Tailwind CSS v4 + Framer Motion** — custom design system (warm literary palette, Fraunces + Inter), not a generic template.
- **Zustand (`persist` → localStorage)** — "My Books" / "Want to Read" state for guests; syncs to Supabase for signed-in users (see [Architecture](#architecture)).
- **Open Library API** — book data (search, covers, ratings, ISBNs). Free, no key required. (Google Books was the original plan but its anonymous quota is shared/global and was already exhausted in testing — Open Library has no such shared-quota problem.)
- **Groq API (`groq-sdk`, OpenAI-compatible)** — `openai/gpt-oss-120b` for the AI assistant (tool-calling, grounded in live search results), `qwen/qwen3.6-27b` for the cover-photo identifier (the only current Groq model with vision). Free tier, no billing required. Called only from server routes.
- **Supabase** — Google OAuth + Postgres with Row Level Security, for cross-device library sync. Free tier. See `supabase/schema.sql`.

## Setup

```bash
npm install
cp .env.local.example .env.local
```

Add your key to `.env.local`:

```
GROQ_API_KEY=...
```

Get one free (no credit card) at https://console.groq.com/keys. Without it, the site still fully works (browsing, search, library, discover) — the AI Assistant and cover scanner show a clear "not configured" message instead of failing silently. Same pattern for Supabase (Google login/cloud sync) and the other optional keys — see `.env.local.example` for the full list and setup steps.

```bash
npm run dev
```

## Architecture

```
src/
  app/
    page.tsx                 Home
    discover/                Discover (filters, infinite load)
    my-books/, want-to-read/ Library views
    ai/                      AI chat + cover scanner (tabs)
    api/
      books/search/          GET — proxies Open Library search
      books/detail/          GET — lazy-loads a work's description
      ai/chat/                POST — tool-use loop against Groq
      ai/scan/                POST — vision-based cover ID
  components/
    book/                    BookCard, BookCarousel, BookGrid, BookModal, LibraryBookCard, GenreSection
    home/                    Hero, BookSection
    discover/                Filters
    library/                 LibraryView (shared by My Books / Want to Read)
    ai/                      AIChat, ChatBubble, RecommendationCard, ImageBookScanner
    layout/                  Navbar, SearchBar, ThemeToggle, FloatingAIButton
    ui/                      Button, Badge, RatingStars, loading/empty/error states
  lib/
    books-api.ts             Open Library client + normalization to the app's `Book` type
    purchase-links.ts        Builds real retailer search URLs (Amazon, B&N, Bookshop.org) + the book's own Open Library link
    groq.ts                  Server-only Groq client
    supabase/                Browser/server/admin Supabase clients, cloud library sync
  store/                     Zustand stores (library, modal)
```

### Data flow

Every book card and the modal share one `Book` shape (`src/lib/types.ts`), normalized once in `books-api.ts`, so there's a single source of truth regardless of whether the book came from a genre carousel, search, AI recommendation, or cover scan.

### AI Assistant (`/api/ai/chat`)

The model is given two tools: `search_books` (queries Open Library live) and `present_recommendations` (the model calls this with the ids of books it actually found via search, to trigger book cards in the UI). The system prompt requires every recommendation to be grounded in a real `search_books` result — the model cannot invent titles. The server loops on tool calls (capped at 4 turns) until the model produces its final text + recommendation ids.

### Cover scanner (`/api/ai/scan`)

The uploaded photo is sent to Groq's `qwen/qwen3.6-27b` vision model with a forced tool call (`return_candidates`) asking for up to 4 plausible title/author/ISBN guesses ranked by confidence. Each candidate is then resolved against Open Library — ISBN first when legible, then title+author, then title alone — so only candidates that resolve to a real book are shown. If nothing resolves, the user sees an honest "couldn't confidently identify this book" state.

### Accounts and cloud sync

Google sign-in via Supabase Auth; `profiles` + `library_entries` tables with Row Level Security (`supabase/schema.sql`) so each user can only ever read/write their own rows. Guests keep working exactly as before via `localStorage`; signing in switches `src/store/library-store.ts` to write through to Supabase, with a one-time prompt to migrate any local books on first sign-in. See `.env.local.example` for full setup steps (Supabase project + Google OAuth client).

## Notes on data quality

Open Library is community-maintained, so a small fraction of records have missing ratings, thin descriptions, or an odd metadata field (e.g. a stray language code from one edition). The UI handles all of this gracefully (empty/loading states throughout) rather than hiding it — it's a tradeoff of using free, real data instead of fabricating clean placeholder content.
