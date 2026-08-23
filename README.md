# ArohonOS — Unified Operations Platform

ArohonOS is a unified digital agency operations platform tailored for companies providing **Web Development**, **App Development**, **Software Development**, **Digital Marketing**, and **Social Media Management**.

---

## 🏛 Architecture Overview

```plaintext
arohon-os/
├── apps/
│   ├── api/             # NestJS REST & WebSocket backend + Swagger + RBAC
│   └── web/             # Next.js 14 frontend (Tailwind CSS, TanStack Query, Lucide, Recharts)
├── packages/
│   ├── database/        # Prisma ORM, migrations, and multi-department seed data
│   └── shared/          # Shared TypeScript Enums, DTOs, interfaces, and contracts
└── docker-compose.yml   # PostgreSQL 16 & Redis 7 services
```

---

## 👥 Roles & Hierarchy

- **Super Admin (Boss / Owner)**: Bird's-eye view across all 5 departments, project health, workload heatmap, global reports.
- **Manager / Team Lead**: Department-scoped command center (e.g. Web Dev Manager can only view and manage Web Dev projects, tasks, and team members). *Scoped at database query level*.
- **Employee**: Daily task list, status updater, time logs, blocker reporter.
- **Client (Phase 2)**: Deliverable approvals, progress monitoring.

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js >= 20.x
- Docker & Docker Compose

### 2. Environment Setup
```bash
cp .env.example .env
```

### 3. Start Database & Redis
```bash
npm run docker:up
```

### 4. Install Dependencies & Generate Prisma Client
```bash
npm install
npm run db:generate
npm run db:push
npm run db:seed
```

### 5. Start Development Servers
```bash
# Run both API and Web concurrently
npm run dev

# Or run separately:
npm run dev:api   # API: http://localhost:4000 (Swagger: http://localhost:4000/api/docs)
npm run dev:web   # Web: http://localhost:3000
```

---

## 🧪 Testing

```bash
# Run all unit and smoke tests in apps/api
npm test
```

---

## 🔑 Default Seeded Accounts (Password: `Arohon2026!`)

| Role | Department | Email |
| :--- | :--- | :--- |
| **Super Admin / Boss** | *Global (All)* | `boss@arohon.com` |
| **Manager** | Web Development | `web.manager@arohon.com` |
| **Manager** | App Development | `app.manager@arohon.com` |
| **Manager** | Software Development | `soft.manager@arohon.com` |
| **Manager** | Digital Marketing | `mkt.manager@arohon.com` |
| **Manager** | Social Media | `social.manager@arohon.com` |
| **Employee** | Web Development | `web.dev@arohon.com` |
| **Employee** | App Development | `app.dev@arohon.com` |
| **Employee** | Software Development | `soft.dev@arohon.com` |
| **Employee** | Digital Marketing | `mkt.exec@arohon.com` |
| **Employee** | Social Media | `social.exec@arohon.com` |
