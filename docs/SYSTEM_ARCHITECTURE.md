# MedCore HMS - System Architecture

## 1. Architecture Overview

MedCore HMS is designed as a layered, multi-tenant
hospital management platform.

The architecture separates presentation, business logic,
data access and infrastructure.

## 2. Presentation Layer

- Next.js 15 App Router
- React 19
- TypeScript
- Tailwind CSS
- Shadcn UI
- Framer Motion
- React Hook Form
- Zod
- TanStack Query
- Zustand

Responsibilities:

- Authentication interfaces
- Role-specific dashboards
- Hospital management interfaces
- Patient self-service portal
- Form validation
- Responsive navigation
- Loading, empty and error states

## 3. Application Layer

Planned technologies:

- NestJS
- TypeScript
- REST API
- Passport.js
- JWT and refresh tokens
- Role-Based Access Control
- Socket.IO
- BullMQ

Responsibilities:

- Authentication and authorization
- Business logic
- Appointment conflict detection
- Clinical workflow management
- Billing calculations
- Notifications
- Audit logging

## 4. Data Layer

Planned technologies:

- PostgreSQL 16
- Prisma ORM
- Redis 7
- AWS S3 or Cloudinary

Responsibilities:

- Relational data storage
- Database migrations
- Hospital tenant isolation
- Session and cache management
- Authorized document storage

## 5. Communication Architecture

Browser / PWA
    |
Next.js Frontend
    |
HTTPS / REST / WebSocket
    |
Nginx Reverse Proxy
    |
NestJS Backend API
    |
PostgreSQL / Redis / Object Storage

## 6. Multi-Tenancy

- Each hospital represents a tenant.
- Hospital-specific records carry a hospital identifier.
- Backend requests validate tenant boundaries.
- Super Admin access is limited to authorized platform tasks.
- Patient records require ownership or authorized care access.
- Frontend checks alone cannot enforce tenant isolation.

## 7. Proposed Frontend Structure

src/
  app/
    (auth)/
    (dashboard)/
    (portal)/
  components/
    ui/
    shared/
    modules/
  hooks/
  services/
  store/
  types/
  lib/
  constants/

## 8. Infrastructure

Planned full-stack infrastructure:

- Docker and Docker Compose
- Nginx
- GitHub Actions
- AWS
- Vercel
- Sentry

Infrastructure installation is deferred until required.

## 9. Local Development

Frontend host: 127.0.0.1
Frontend port: 3100
Planned backend port: 3001

Backend port availability must be verified before use.

Use synthetic demonstration data only.

## 10. Project Isolation

MedCore HMS is independent of StrokeInsight AI.

Do not modify the academic project's files, datasets,
trained models, environments or existing services.

## 11. Implementation Strategy

Prioritize frontend development.

Use clearly identified synthetic data and replaceable
service interfaces until backend integration is available.

Mock authentication and permissions must not be
represented as production security.

Final frontend or full-stack submission scope remains
pending mentor clarification.

## 12. Implementation Status

Starter frontend: Verified.
Architecture: Planned.
Functional modules: Pending.
Backend: Pending.
Database: Pending.
Deployment: Pending.
Security validation: Pending.
