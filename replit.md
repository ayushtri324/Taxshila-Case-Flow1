# Taxshila - Case Management System

## Overview

A full-stack web application for Taxshila to manage client cases and employee calling workflows.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: JWT (jsonwebtoken + bcryptjs)
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui

## Features

- JWT authentication with Admin and Agent roles
- Admin dashboard with case stats and conversions
- Case management: create, assign, update status, delete
- Agent dashboard: view only assigned cases
- Follow-up system: add dates and remarks for interested clients
- Search and filter cases by agent/status
- Color-coded status badges

## User Roles

- **Admin**: Full access - create cases, assign to agents, view all
- **Agents**: Only see their assigned cases, update status, add follow-ups

## Default Credentials

- Admin: `admin@taxshila.com` / `admin123`
- Agents: e.g. `priya@taxshila.com` / `admin123`

## Case Statuses

- `new` - newly created
- `interested` - client is interested
- `not_interested` - client not interested
- `not_picking` - client not picking calls
- `converted` - deal closed
- `not_converted` - deal not closed

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Artifacts

- `artifacts/taxshila` — React frontend (served at `/`)
- `artifacts/api-server` — Express API server (served at `/api`)

## Database Schema

- `users` — id, name, email, password, role (admin/agent), created_at
- `cases` — id, client_name, phone, email, notes, status, assigned_to, created_at, updated_at
- `follow_ups` — id, case_id, follow_up_date, remarks, created_at

## API Routes

- `POST /api/auth/login` — login
- `GET /api/auth/me` — get current user
- `GET/POST /api/users` — list/create agents (admin only)
- `DELETE /api/users/:id` — delete agent (admin only)
- `GET/POST /api/cases` — list/create cases
- `GET/PATCH/DELETE /api/cases/:id` — get/update/delete case
- `PATCH /api/cases/:id/assign` — assign case to agent (admin only)
- `POST /api/cases/:id/followups` — add follow-up
- `GET /api/dashboard/summary` — dashboard stats

## Notes

- After codegen, manually fix `lib/api-zod/src/index.ts` to only have `export * from "./generated/api";` (codegen may re-add extra exports)
- SESSION_SECRET env var is used for JWT signing
