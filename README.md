# Buyer Portal — Call Analytics Dashboard

Enterprise SaaS analytics platform for call data visualization and reporting.

## Quick Start

```bash
npm install
npm run db:setup    # Create database + seed data
npm run dev         # Start at http://localhost:3000
```

## Login Credentials

| Role  | Email              | Password  | Redirects To       |
|-------|--------------------|-----------|--------------------|
| Buyer | buyer@company.com  | buyer123  | /buyer/dashboard   |
| Admin | admin@company.com  | admin123  | /admin/dashboard   |

## Features

### Buyer Portal (Read-Only)
- **Dashboard** — 13 KPI cards + 10 Recharts visualizations
- **Call Explorer** — Searchable/sortable table with filters, pagination, CSV export
- **Call Details** — Full call metadata, timeline, recording, disposition
- **Reports** — View/download generated reports with summary statistics
- **Verification** — SHA-256 report integrity verification
- **Notifications** — Event feed with unread badges
- **Profile** — Account info, password change
- **Global Search** — Cmd+K search across calls, reports, campaigns

### Security
- Role-based access control (BUYER vs ADMIN)
- Middleware-protected routes
- Buyers get 403 on admin endpoints and write operations
- JWT session cookies (HttpOnly)

### Seed Data
- 45 inbound calls (Jul 27–31, 2024) including priority record `+14026592094`
- All calls marked as **Inbound** direction
- 1 verifiable report (RPT-20240731-001)
- 5 sample notifications

## Tech Stack

Next.js 16 · TypeScript · Tailwind CSS 4 · Prisma (SQLite) · Recharts · Framer Motion · Lucide Icons
