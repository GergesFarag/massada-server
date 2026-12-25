# Restaurant Server — Stack & API Plan

DIY coaching plan — user implements NestJS + PostgreSQL restaurant API themselves; agent provides step-by-step instructions only (no coding by the agent).

## Recommended tech stack (and why)

| Layer | Choice | Why |
|-------|--------|-----|
| API framework | **NestJS** (keep current project) | Already scaffolded; modular modules map cleanly to menu/orders/users/admin; strong TypeScript, guards, DTOs, validation |
| Language | **TypeScript** | Shared types with a future website; safer refactors as features grow |
| Database | **PostgreSQL** | Relational fit for categories → items → orders → order_lines; solid for i18n columns and admin reporting |
| ORM | **Prisma** | Clear schema, migrations, type-safe queries; fast to iterate for CRUD-heavy restaurant APIs |
| Auth | **JWT** (`@nestjs/jwt` + Passport) + **role** (`USER` / `ADMIN`) | Website users (favorites, history, ratings) and admin dashboard share one auth model |
| Validation | **class-validator** + **class-transformer** | Request DTO validation at the controller edge |
| i18n data | **Translated fields on entities** (`nameNl` / `nameEn`, etc.) | Simple, query-friendly for Dutch-primary + English; no extra CMS needed for v1 |
| Config | **`@nestjs/config` + `.env`** | DB URL, JWT secret, CORS origins |
| API docs | **Swagger** (`@nestjs/swagger`) | Speeds website + admin integration |

**Not in v1:** Stripe/payment providers, delivery GPS tracking, multi-branch.

```mermaid
flowchart LR
  Website[Website] --> API[NestJS API]
  Admin[Admin Dashboard] --> API
  API --> Auth[JWT Auth]
  API --> PG[(PostgreSQL)]
  Auth --> PG
```

---

## Domain model (core entities)

- **User** — email, password hash, name, role (`USER` | `ADMIN`), timestamps  
- **Category** — `nameNl`, `nameEn`, sortOrder, isActive  
- **MenuItem** — categoryId, `nameNl`/`nameEn`, `descriptionNl`/`descriptionEn`, price (cents or decimal), imageUrl, isAvailable, sortOrder  
- **Order** — userId, status (`PENDING` → `CONFIRMED` → `PREPARING` → `READY` → `OUT_FOR_DELIVERY`? → `COMPLETED` | `CANCELLED`), fulfillment (`PICKUP` | `DELIVERY`), address/notes, paymentMethod fixed `CASH`, totals  
- **OrderItem** — orderId, menuItemId, quantity, unitPrice snapshot, name snapshot (so history survives menu edits)  
- **Favorite** — userId + menuItemId (unique pair)  
- **Rating** — userId, menuItemId (or orderId), score 1–5, optional comment; one rating per user per item (or per order — default: **per menu item after purchase**)

Default order statuses for cash-only flow:

`PENDING` → `CONFIRMED` → `PREPARING` → `READY` → `COMPLETED` (+ `CANCELLED`)

---

## API surface (by module)

### Auth
- `POST /auth/register` — customer signup  
- `POST /auth/login` — returns JWT  
- Admin seeded or promoted via role (no public admin register)

### Menu (public + admin)
- `GET /categories?lang=nl|en` — list active categories (+ optional nested items)  
- `GET /menu-items?categoryId=&lang=` — list available items  
- `GET /menu-items/:id?lang=` — item detail  
- **Admin:** `POST/PATCH/DELETE /admin/categories`, `POST/PATCH/DELETE /admin/menu-items`

### Orders
- `POST /orders` — authenticated; create cash order from cart payload  
- `GET /orders/me` — order history  
- `GET /orders/:id` — detail + status (owner or admin)  
- **Admin:** `GET /admin/orders?status=`, `PATCH /admin/orders/:id/status`

### Favorites & ratings
- `GET/POST/DELETE /favorites` (and `DELETE /favorites/:menuItemId`)  
- `POST /ratings`, `GET /menu-items/:id/ratings` (aggregate + list)

### i18n convention
- Query `?lang=nl` (default) or `en`  
- Responses expose resolved `name` / `description` for the requested lang, plus raw `nameNl`/`nameEn` on admin endpoints when useful

---

## Implementation phases

### Phase 1 — Foundation (first coding slice)
1. Add Prisma, PostgreSQL connection, `.env.example`  
2. Define schema for User, Category, MenuItem (+ enums)  
3. Wire ConfigModule, ValidationPipe, CORS, Swagger in [`src/main.ts`](src/main.ts)  
4. Auth module (register/login, JWT strategy, `RolesGuard`)  
5. Categories + MenuItems modules with public GET + admin CRUD  

### Phase 2 — Orders & tracking
6. Order + OrderItem models and create/list/detail APIs  
7. Admin order list + status transitions (validate allowed transitions)  
8. Snapshot item name/price on order lines  

### Phase 3 — User engagement
9. Favorites module  
10. Ratings module (restrict to users who ordered the item, if straightforward)  
11. Seed script: sample Dutch/English menu + one admin user  

---

## Project layout (Nest modules)

```
src/
  prisma/
  auth/
  users/
  categories/
  menu-items/
  orders/
  favorites/
  ratings/
  common/ (guards, decorators, lang helper)
```

Extend [`src/app.module.ts`](src/app.module.ts) to import these modules; keep the default hello controller only as a health check or replace with `GET /health`.

---

## Coaching mode (you code, I guide)

You implement everything yourself. I give detailed steps, file contents, and commands. When a step works, say **"done"** (or paste an error) and I give the next step.

### Phase 1 breakdown (do in order)

1. **Install PostgreSQL + packages + Prisma init**
2. **Write Prisma schema** (User, Category, MenuItem) + migrate
3. **PrismaModule** Nest wrapper
4. **Config, ValidationPipe, CORS, Swagger** in `main.ts` / `app.module.ts`
5. **Auth module** (register, login, JWT, roles)
6. **Categories + MenuItems** (public GET + admin CRUD + `?lang=`)

Phases 2–3 come after Phase 1 is working.
