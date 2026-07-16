# Implementation Plan

## Phase 1: Project Setup

- [x] Initialize monorepo structure (`/client`, `/server`)
- [x] Set up Express server with TypeScript
- [x] Set up React app with TypeScript
- [x] Set up PostgreSQL database

## Phase 2: Authentication

- [x] Create login page
- [x] Implement login API endpoint
- [x] Implement session-based authentication middleware
- [x] Implement logout API endpoint
- [x] Add route protection on the frontend (redirect to login if unauthenticated)

## Phase 3: User Management

- [x] Create user management page (admin only)
- [x] Implement create agent API endpoint
- [x] Implement list users API endpoint
- [x] Implement edit user API endpoint
- [x] Implement delete user API endpoint
- [x] Add role-based access control (admin vs agent)

## Phase 4: Ticket CRUD

- [ ] Implement create ticket API endpoint — not built as a manual endpoint; by design (see `project-scope.md`), tickets are only ever created via the inbound email webhook (`POST /api/webhooks/inbound-email`), not manually by agents.
- [x] Implement list tickets API endpoint (with filtering by status and category, sorting)
- [x] Implement get ticket API endpoint
- [x] Implement update ticket API endpoint (change status, assign agent)
- [x] Create ticket list page with filtering and sorting
- [x] Create ticket detail page

## Phase 5: AI Features

- [x] Set up AI provider integration — implemented with OpenAI (GPT-5 Nano via Vercel AI SDK) instead of the Claude API originally noted in `tech-stack.md`
- [x] Implement auto-classification endpoint (categorize incoming tickets)
- [x] Implement AI summary endpoint (generate ticket summary)
- [x] Implement AI suggested reply endpoint (polish/improve agent draft replies)
- [x] Build knowledge base structure and seed with initial content
- [x] Integrate AI features into ticket detail page UI

## Phase 6: Email Integration

- [x] Set up email provider (SendGrid/Mailgun) — SendGrid for both inbound parsing and outbound sending (Gmail SMTP was tried but Railway blocks outbound connections to smtp.gmail.com; outbound uses SendGrid's HTTPS API with Single Sender Verification since no domain is available)
- [x] Implement inbound email webhook to create tickets
- [x] Implement outbound email sending when an agent replies
- [x] Handle email threading (replies linked to existing tickets)

## Phase 7: Dashboard

- [x] Create dashboard page with ticket overview stats (open, resolved, closed counts)
- [x] Add tickets by category breakdown
- [x] Add recent tickets list
- [x] Add quick filters to navigate to filtered ticket list

## Phase 8: Polish & Deployment

- [x] Add input validation and error handling across all endpoints
- [x] Add loading states and error states on the frontend
- [x] Write Dockerfile for server and client
- [x] Set up Docker Compose for local development
- [x] Write deployment configuration
