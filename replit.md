# Perkly - Digital Loyalty System

Developed by **Boss Booth SA**.

A multi-tenant, mobile-first SaaS Digital Loyalty System for small businesses (coffee shops, salons, cafes). Merchants manage loyalty programs; customers earn rewards through repeat visits tracked via QR codes.

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Shadcn UI, TanStack Query, Wouter (routing), Framer Motion
- **Backend**: Express 5, TypeScript (tsx), Passport.js (local auth), express-session
- **Database**: PostgreSQL via Drizzle ORM (connect-pg-simple for sessions)
- **QR**: @yudiel/react-qr-scanner (merchant scanning), qrcode.react (customer card)

## Project Structure

```
client/        - React frontend
  src/
    pages/     - Auth, Dashboard, Scan, Customers, Card, Settings, Join
    components/- Layout + Shadcn UI components
    hooks/     - use-auth, use-business, use-customers
    lib/       - queryClient, utils
server/        - Express backend
  index.ts    - App entry point, port 5000
  routes.ts   - API routes
  auth.ts     - Passport + session setup
  storage.ts  - Database access layer
  db.ts       - Drizzle + pg pool
shared/
  schema.ts   - Drizzle schema + Zod types (businesses, customers, visits_log)
  routes.ts   - Shared route constants
script/
  build.ts    - Production build script
```

## Running the App

- **Dev**: `npm run dev` (tsx server/index.ts, Vite middleware)
- **Build**: `npm run build`
- **Start**: `npm start` (production, serves dist/)
- **DB migrate**: `npm run db:push`

## Environment Variables

- `DATABASE_URL` - PostgreSQL connection (auto-set by Replit)
- `SESSION_SECRET` - Required secret for session signing
- `PORT` - Server port (default: 5000)

## Key Features

- Merchant registration/login
- Customer registration with QR code loyalty card
- QR scanning to log visits
- Reward redemption tracking
- Dashboard with visit analytics
- Settings for reward configuration
