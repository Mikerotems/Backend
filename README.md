# Backend
for internship

# HRStack — Project Kickoff & Working Agreements

## 1. Product Overview
* **Product Name:** HRStack
* **Mission:** A multi-tenant People Operations, HRIS, and Employee Self-Service platform built for modern distributed and Nigerian/African teams—combining statutory leave compliance, company asset lifecycle tracking, attendance logging, and tamper-evident audit trails.
* **Tech Stack:** Node.js, Express.js, Prisma ORM (v7), PostgreSQL (with Row-Level Security), Redis (with automatic in-memory fallback), and S3/MinIO (with local disk fallback).

---

## 2. Scope Tiers

| Tier | Target Audience | Included Capabilities |
| :--- | :--- | :--- |
| **Tier 1: Core MVP (Milestone 1)** | Early-stage startups & small teams | Multi-tenant workspaces, RBAC roles, email invites, employee directory, onboarding task checklists, Nigerian statutory holiday-aware leave management, document storage, weekly check-ins, and pulse surveys. |
| **Tier 2: People Ops & Self-Service (Milestone 2)** | Growing organizations (20–150 staff) | Company hardware & asset inventory (assign/recover), clock-in/clock-out attendance & punctuality analytics, HR helpdesk & document request portal, and real-time in-app notifications. |
| **Tier 3: Compliance & Enterprise (Milestone 3)** | Regulated & multi-branch enterprises | Tamper-evident compliance audit logs (SOC2 & NDPR CSV exports), custom workspace security policies, SSO/Google OAuth enforcement, and automated payroll batch approvals. |

---

## 3. Team Working Agreements

### Git & Branching Workflow
* `main` is protected and always deployable.
* Create feature branches from `main` using the convention: `feat/<module-name>`, `fix/<issue-name>`, or `chore/<task-name>`.
* Open a Pull Request (PR) for all changes; require at least one review or clean local smoke test before merging.

### API Contract & Response Envelope
All endpoints must follow a consistent JSON response structure:
* **Success (`200` / `201`):**
  ```json
  { "success": true, "data": { ... } }

THIS IS THE NEXT BIG THING