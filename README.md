# FORGE/MMS — Manufacturing Management System

A role-based manufacturing operations workspace built on **TanStack Start (React 19)** + **Lovable Cloud (Postgres + Auth + RLS + serverless functions)**.

> The original SRS specified Node/Express + MongoDB. The implementation translates that design 1:1 onto Lovable Cloud: Mongoose models → Postgres tables, Express controllers → server logic + RLS, JWT middleware → Supabase auth + `has_role()` security definer.

## ⚙️ Tech stack

| Layer       | Technology                                                  |
| ----------- | ----------------------------------------------------------- |
| Frontend    | React 19, TanStack Router (file-based), Tailwind CSS v4     |
| Backend     | Lovable Cloud (Postgres + Auth + Row-Level Security)        |
| Auth        | Email/password JWT via Supabase Auth                        |
| Styling     | Inter + JetBrains Mono, industrial steel/amber design system|

## 👥 Roles

`admin` · `dealer` · `supplier` — stored in dedicated `user_roles` table (never on profiles) and resolved by the `has_role(uuid, app_role)` security-definer function.

## 🧭 SRS → Implementation traceability

| SRS module                | Status (v1) | Tables                       | Routes / Files                                     | UML mapping                  |
| ------------------------- | ----------- | ---------------------------- | -------------------------------------------------- | ---------------------------- |
| 1. Authentication         | ✅          | `auth.users`, `user_roles`   | `/login`, `/signup`, `useAuth.tsx`                 | UC-Login, Class: User/Role   |
| 2. Billing                | ⏳ roadmap  | `bills` (planned)            | —                                                  | UC-GenerateInvoice           |
| 3. Dealer Management      | ✅          | `dealers`                    | `/dealers`                                         | Class: Dealer ↔ Order        |
| 4. Inventory              | ✅          | `products`, `parts`          | `/products`, `/parts`, `StockBadge.tsx`            | Class: Product/Part ↔ Stock  |
| 5. Requests Handling      | ✅ (orders) | `orders`                     | `/orders`                                          | UC-PlaceOrder, UC-Approve    |
| 6. Supplier Management    | ✅          | `suppliers`                  | `/suppliers`                                       | Class: Supplier ↔ Quotation  |
| 7. Quotation System       | ⏳ roadmap  | `quotations` (planned)       | —                                                  | UC-CompareQuotation          |
| 8. Production             | ✅ (basic)  | `orders.status='fulfilled'` decrements `products.stock_qty` | `/orders` → Fulfill action     | Seq-FulfillOrder             |
| 9. Product Supply         | ✅ (basic)  | order status flow            | `/orders`                                          | UC-DispatchProduct           |
| 10. Transactions          | ⏳ roadmap  | `transactions` (planned)     | —                                                  | Class: Transaction Log       |
| 11. Reports & Analytics   | 🟡 partial  | aggregate from existing      | `/dashboard`                                       | UC-ViewReports               |
| 12. Intelligent Decision  | ⏳ roadmap  | derive from history          | —                                                  | Recommend supplier / qty     |

## 🗄️ Database schema

| Table         | Purpose                                                     |
| ------------- | ----------------------------------------------------------- |
| `profiles`    | 1-1 with `auth.users`; full_name, company, phone            |
| `user_roles`  | Many-to-many user↔role; **roles are never on profiles**     |
| `products`    | Finished goods: sku, name, unit_price, stock_qty, reorder_level |
| `parts`       | Raw parts: sku, name, stock_qty, reorder_level              |
| `dealers`     | Dealer accounts (admin-managed)                             |
| `suppliers`   | Supplier accounts + rating                                  |
| `orders`      | Dealer orders → status workflow (pending/approved/rejected/fulfilled) |

### Security (RLS)

- **products / parts** — readable by any signed-in user; writable only by admins
- **dealers / suppliers** — admin-managed; users can read their own linked row
- **orders** — admins manage everything; dealers can read & insert their own only
- **profiles / user_roles** — users see their own; admins see all
- All admin checks go through the `has_role(auth.uid(), 'admin')` security-definer function to avoid recursive RLS

## 📁 Folder structure (modular)

```
src/
├── components/         → AppShell, RequireAuth, StockBadge, ui/*
├── hooks/              → useAuth (session + role)
├── integrations/       → supabase clients (auto-generated)
├── lib/                → utils
├── routes/             → file-based routes (= controllers/views)
│   ├── index.tsx       → public landing
│   ├── login.tsx
│   ├── signup.tsx
│   ├── dashboard.tsx
│   ├── products.tsx
│   ├── parts.tsx
│   ├── dealers.tsx
│   ├── suppliers.tsx
│   └── orders.tsx
└── styles.css          → design system (oklch tokens)
```

## 🚀 Getting started

1. Sign up at `/signup` — pick **admin** for the first user so you can manage everything.
2. Add a few **products** and **parts** (Inventory).
3. Add **dealers** and **suppliers**.
4. Sign up another account as **dealer** to create orders, then approve/fulfill them as admin.

## 🗺️ Roadmap (v2+)

- Quotation comparison engine + supplier recommendation (lowest cost / fastest delivery)
- Transactions ledger (inward/outward) with audit trail
- Reports & charts (Recharts) — sales, stock movement, demand forecast
- AI suggestions (replenishment qty, production trigger) via Lovable AI Gateway
- PDF invoice generation
- Email notifications to dealers
