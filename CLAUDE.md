# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup        # First-time setup: install deps, generate Prisma client, run migrations
npm run dev          # Start dev server (Turbopack) at http://localhost:3000
npm run build        # Production build
npm run lint         # Run ESLint
npm run test         # Run Vitest tests
npm run db:reset     # Reset SQLite database
```

To run a single test file: `npx vitest run src/path/to/__tests__/file.test.ts`

## Environment

- `ANTHROPIC_API_KEY` in `.env` — optional; without it, the app uses a mock provider that returns static example components
- `JWT_SECRET` — defaults to a dev key if unset

## Architecture

UIGen is a Next.js 15 app where users describe React components in chat and get live previews with generated code.

### Request Flow

1. User sends a chat message → `POST /api/chat` (streaming)
2. Server calls Claude (Haiku 4.5) with a system prompt and two tools: `str_replace_editor` and `file_manager`
3. Claude responds with tool calls that create/modify files in a **virtual file system** (in-memory, no disk I/O)
4. Tool results stream back; the client updates its VFS context
5. Preview iframe compiles the VFS files with Babel standalone and renders the component live

### Key Modules

**`src/lib/file-system.ts`** — `VirtualFileSystem` class: all file CRUD, rename, serialization for DB persistence. This is the source of truth for generated code.

**`src/lib/contexts/file-system-context.tsx`** — React context wrapping VFS. Processes incoming tool calls from Claude (create, str_replace, insert, rename, delete) and keeps UI in sync.

**`src/lib/contexts/chat-context.tsx`** — Wraps Vercel AI SDK's `useChat()`. Passes the file system context's tool handler to process streaming tool calls.

**`src/lib/provider.ts`** — `getLanguageModel()` factory: returns Claude Haiku 4.5 when API key is present, otherwise `MockLanguageModel` which produces realistic pre-canned component examples.

**`src/app/api/chat/route.ts`** — The only API route. Deserializes the VFS from the request, wires up the two tools, streams the response, and persists project state to SQLite on completion (if authenticated).

**`src/components/preview/PreviewFrame.tsx`** — Renders an iframe. Finds the entry point file (App.jsx, index.jsx, etc.) from the VFS, transforms JSX/imports for browser execution, and injects into the iframe.

**`src/lib/tools/`** — Zod-validated tool schemas for `str_replace_editor` (view/create/str_replace/insert) and `file_manager` (rename/delete).

### Database

Prisma + SQLite. Two models: `User` (email/password auth) and `Project` (stores `messages` and `data` as JSON strings — `data` is the serialized VFS). Schema at `prisma/schema.prisma`.

### Auth

JWT sessions via HTTP-only cookies. Anonymous users can generate components; projects only persist to DB when authenticated. `src/lib/auth.ts` handles session lifecycle.

### Path Alias

`@/*` maps to `./src/*`.
