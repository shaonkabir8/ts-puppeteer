<div align="center">

```
██╗   ██╗███████╗ ██████╗ ██╗  ██╗ █████╗
██║   ██║╚══███╔╝██╔═══██╗██║  ██║██╔══██╗
██║   ██║  ███╔╝ ██║   ██║███████║███████║
██║   ██║ ███╔╝  ██║   ██║██╔══██║██╔══██║
╚██████╔╝███████╗╚██████╔╝██║  ██║██║  ██║
 ╚═════╝ ╚══════╝ ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝
```

**`uzoha-backend`**

*TikTok × IMO — reimagined. Anonymous. Live. Monetized.*

---

![Node](https://img.shields.io/badge/Node.js-20_LTS-339933?style=flat-square&logo=nodedotjs)
![Express](https://img.shields.io/badge/Express-ESM-000000?style=flat-square&logo=express)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase_RLS-4169E1?style=flat-square&logo=postgresql)
![Redis](https://img.shields.io/badge/Redis-Upstash-DC382D?style=flat-square&logo=redis)
![Flutter](https://img.shields.io/badge/Flutter-3.x-02569B?style=flat-square&logo=flutter)
![JWT](https://img.shields.io/badge/JWT-RS256-000000?style=flat-square&logo=jsonwebtokens)
![Socket.io](https://img.shields.io/badge/Socket.io-WSS-010101?style=flat-square&logo=socketdotio)
![AWS S3](https://img.shields.io/badge/AWS-S3_+_CloudFront-FF9900?style=flat-square&logo=amazonaws)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

</div>

---

## 🧬 What is Uzoha?

> **Uzoha** is not another TikTok clone.

It's a **hybrid social platform** where short-form video meets live communication — wrapped with a layer of **anonymous identity**, **real-time monetization**, and **live-room interaction** that no current mainstream app combines in one place.

Think:
- 📱 **TikTok** feed (but with voice replies on comments)
- 📞 **IMO/WhatsApp** calls (but coin-metered and creator-monetized)
- 🎭 **Anonymous mode** (real identity fully isolated — not just a username change)
- 🏆 **Contests** (creator-vs-creator, audience-voted, prize pool)
- 🔴 **Live rooms** (multi-host, real-time gifting, tipping)
- 💰 **Provider mode** (creators monetize calls, DMs, content)

---

## ⚡ Why It's Unique

| Feature | TikTok | Instagram | IMO | **Uzoha** |
|---|---|---|---|---|
| Short-form feed | ✅ | ✅ | ❌ | ✅ |
| Voice comment replies | ❌ | ❌ | ❌ | ✅ |
| Anonymous mode (identity-isolated) | ❌ | ❌ | ❌ | ✅ |
| Coin-metered live calls | ❌ | ❌ | ❌ | ✅ |
| Creator-monetized calls | ❌ | ❌ | ❌ | ✅ |
| Live rooms (multi-host) | ✅ | ✅ | ❌ | ✅ |
| Contests with prize pool | ❌ | ❌ | ❌ | ✅ |
| Provider / expert mode | ❌ | ❌ | ❌ | ✅ |
| RS256 JWT + Redis session | — | — | — | ✅ |
| RLS enforced at DB layer | — | — | — | ✅ |

**No app on the internet combines all of this in one platform.**

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                         │
│              Flutter 3.x  (iOS + Android)                   │
│           Riverpod + Dio  |  Socket.io client               │
└────────────────────────┬────────────────────────────────────┘
                         │  HTTPS / WSS
┌────────────────────────▼────────────────────────────────────┐
│                        API LAYER                            │
│              Node.js 20 LTS + Express (ESM)                 │
│    Helmet │ XSS-Clean │ Rate-Limit │ CORS Whitelist         │
│    JWT RS256 Middleware │ Joi Validation                     │
└──────┬───────────────────────────────┬───────────────────────┘
       │                               │
┌──────▼──────┐                ┌───────▼──────┐
│  PostgreSQL │                │    Redis     │
│  (Supabase) │                │  (Upstash)   │
│  RLS ON     │                │              │
│  ─────────  │                │  ──────────  │
│  profiles   │                │  refresh:*   │
│  posts      │                │  blacklist:* │
│  follows    │                │  rate-limit  │
│  calls      │                │  cache:feed  │
│  wallet_txn │                │  call:state  │
│  anon_prof  │                │  balance:*   │
└─────────────┘                └──────────────┘
       │
┌──────▼──────────────────────┐
│        MEDIA LAYER          │
│  AWS S3 + CloudFront CDN    │
│  HLS Streaming (Bull Queue) │
│  Video Processing Jobs      │
└─────────────────────────────┘
```

### Request Flow

```
Request
  │
  ▼
Rate Limiter (Redis)
  │
  ▼
Auth Middleware (JWT RS256 verify → jti blacklist check)
  │
  ▼
Joi Validation
  │
  ▼
Controller (req/res only)
  │
  ▼
Service (business logic + Redis cache)
  │
  ▼
Repository (parameterized SQL only)
  │
  ▼
PostgreSQL (RLS enforced)
```

---

## 📦 Tech Stack

### Backend
| Layer | Tech |
|---|---|
| Runtime | Node.js 20 LTS (ESM) |
| Framework | Express.js |
| Database | PostgreSQL via Supabase (RLS) |
| Cache / Sessions | Redis via Upstash |
| Auth | JWT RS256 — 15m access / 30d refresh |
| Realtime | Socket.io (WSS) |
| Media | AWS S3 + CloudFront (HLS) |
| Jobs | Bull Queue (video processing) |
| Search | Elasticsearch |
| Push | Firebase Cloud Messaging |
| Payments | SSLCommerz (BDT) + Stripe |
| Subscriptions | RevenueCat |
| Security | Helmet + XSS-Clean + Rate-Limit |
| Validation | Joi |
| Logging | Winston |
| Testing | Jest |

### Mobile
| Layer | Tech |
|---|---|
| Framework | Flutter 3.x |
| State | Riverpod |
| HTTP | Dio |
| Platform | iOS + Android |

---

## 👤 User Identity System

```
┌─────────────────────────────────────────────────┐
│                   USER TYPES                    │
├────────────────┬────────────────┬───────────────┤
│   GUEST        │   NORMAL       │   ANONYMOUS   │
│                │                │               │
│ Read-only      │ Full access    │ Isolated      │
│ No auth        │ JWT session    │ identity      │
│ Public feed    │ Wallet         │               │
│ Public profile │ Calls          │ real_user_id  │
│                │ Follow/Post    │ NEVER exposed │
└────────────────┴────────────────┴───────────────┘
                          │
                          │  switch (no re-login)
                          ▼
              JWT re-issued with:
              active_mode: "anonymous"
              active_profile_id: anon_profile_id
```

Anonymous mode is **not** just a display name change.
Real identity is cryptographically separated at the **JWT**, **Redis**, and **DB layer** simultaneously.

---

## 🗂️ Folder Structure

```
uzoha-backend/
├── src/
│   ├── config/
│   │   ├── env.js           # Central config
│   │   ├── db.js            # pg pool
│   │   ├── redis.js         # session + cache
│   │   └── logger.js        # Winston
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── rateLimit.middleware.js
│   │   └── security.middleware.js
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.validation.js
│   │   │   ├── auth.repository.js
│   │   │   ├── auth.service.js
│   │   │   ├── auth.controller.js
│   │   │   ├── auth.routes.js
│   │   │   └── __tests__/
│   │   ├── profile/
│   │   │   ├── profile.validation.js
│   │   │   ├── profile.repository.js
│   │   │   ├── profile.service.js
│   │   │   ├── profile.controller.js
│   │   │   ├── profile.routes.js
│   │   │   └── __tests__/
│   │   ├── feed/            # Module 3 →
│   │   ├── post/            # Module 4 →
│   │   ├── wallet/          # Module 5 →
│   │   └── call/            # Module 6 →
│   └── server.js
├── migrations/
│   ├── 001_auth_system.sql
│   ├── 002_profile_system.sql
│   └── ...
├── keys/
│   ├── private.pem          # RS256 private
│   └── public.pem           # RS256 public
├── .env                     # Never commit
├── .env.example
├── package.json
└── jest.config.js
```

---

## 🗺️ Module Roadmap

```
 ████████████████████████░░░░░░░░░░░░░░░░░░░░  ~20%
```

### ✅ Module 1 — Auth + Core Infrastructure `[LOCKED]`
- [x] Express server (ESM)
- [x] PostgreSQL pool (Supabase)
- [x] Redis client (Upstash)
- [x] JWT RS256 (private/public key)
- [x] Register / Login / Refresh / Logout
- [x] Refresh token rotation + jti blacklist
- [x] Helmet + XSS-Clean + Rate-Limit + CORS
- [x] Winston logger
- [x] `001_auth_system.sql` migration

---

### ✅ Module 2.1 — Profile System `[COMPLETE]`
- [x] Normal profile CRUD
- [x] Anonymous profile isolation
- [x] Mode switch (JWT re-issue, no re-login)
- [x] Privacy enforcement (`is_private_locked`)
- [x] `real_user_id` never in public response
- [x] Redis cache (`profile:*` 300s TTL)
- [x] `002_profile_system.sql` migration
- [x] Jest unit tests

---

### 🔜 Module 2.2 — Follow System `[NEXT]`
- [ ] Follow / Unfollow
- [ ] Follow request (private accounts)
- [ ] Accept / Reject request
- [ ] Followers / Following lists (cursor paginated)
- [ ] Follow state in profile response
- [ ] Redis cache invalidation on follow change

---

### 📅 Module 3 — Feed System
- [ ] Explore feed (cursor paginated)
- [ ] Following feed
- [ ] Anonymous feed
- [ ] Redis cache (60s TTL)
- [ ] Elasticsearch integration

---

### 📅 Module 4 — Post System
- [ ] Create post (video upload → S3)
- [ ] HLS processing (Bull Queue)
- [ ] Voice comment reply
- [ ] Reactions (optimistic-UI safe)
- [ ] Delete / Archive

---

### 📅 Module 5 — Wallet System
- [ ] Top-up (SSLCommerz BDT / Stripe)
- [ ] Balance check (Redis 5s TTL)
- [ ] Atomic deduction (`SELECT FOR UPDATE`)
- [ ] Transaction history
- [ ] Gateway webhook idempotency

---

### 📅 Module 6 — Call System
- [ ] Initiate / Accept / Reject
- [ ] Server-side billing (`setInterval`)
- [ ] Rate from Redis (1hr cache)
- [ ] Call state in Redis (restart-safe)
- [ ] Emit `call:ended` on balance exhaustion

---

### 📅 Module 7 — Live Rooms
- [ ] Create / Join / Leave room
- [ ] Multi-host support
- [ ] Real-time gifting
- [ ] Audience tipping

---

### 📅 Module 8 — Contests
- [ ] Create contest
- [ ] Submit entry
- [ ] Audience voting
- [ ] Prize pool distribution

---

### 📅 Module 9 — Anonymous Mode (Advanced)
- [ ] Anonymous subscription flow
- [ ] Direct anonymous signup
- [ ] RevenueCat integration

---

### 📅 Module 10 — Provider Mode
- [ ] Expert/creator registration
- [ ] Call rate setting
- [ ] Earnings dashboard
- [ ] Payout system

---

## 🔐 Security Model

```
Layer 1 — Transport
  HTTPS only. CORS whitelist. Helmet headers.

Layer 2 — Rate Limiting
  Global: 100 req/15min (Redis distributed)
  Auth: 10 req/15min (brute-force protection)

Layer 3 — Authentication
  JWT RS256. 15min access token.
  Refresh: 30d, Redis-stored, rotated on use.
  jti per session → blacklist on logout.

Layer 4 — Authorization
  Middleware: verify token → check blacklist → attach user.
  RLS: PostgreSQL Row Level Security (Supabase).

Layer 5 — Data
  All SQL: parameterized only. Zero string concat.
  anonymous_profiles.real_user_id: never in API response.
  Passwords: bcrypt cost 12. Never plain text.

Layer 6 — Transactions
  Wallet: BEGIN + SELECT FOR UPDATE + COMMIT/ROLLBACK.
  Gateway webhooks: gateway_ref UNIQUE idempotency.
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20 LTS
- PostgreSQL (Supabase account)
- Redis (Upstash account)
- AWS S3 bucket + CloudFront distribution
- RSA key pair (RS256)

### Generate RSA Keys
```bash
mkdir -p keys
openssl genrsa -out keys/private.pem 2048
openssl rsa -in keys/private.pem -pubout -out keys/public.pem
```

### Install
```bash
git clone https://github.com/shaonkabir8/uzoha-backend.git
cd uzoha-backend
npm install
```

### Environment
```bash
cp .env.example .env
# Fill in all values — see .env.example
```

### Run Migrations
```bash
psql $DATABASE_URL -f migrations/001_auth_system.sql
psql $DATABASE_URL -f migrations/002_profile_system.sql
```

### Start
```bash
# Development
npm run dev

# Production
npm start
```

### Test
```bash
npm test
# or specific module
npm test -- --testPathPattern=auth
```

---

## 🌐 API Reference

### Auth
```
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
```

### Profile
```
GET    /api/v1/profile/me
PUT    /api/v1/profile/me
GET    /api/v1/profile/:username
POST   /api/v1/profile/switch-mode
GET    /api/v1/profile/anonymous/me
PUT    /api/v1/profile/anonymous/me
```

### Response Format (all endpoints)
```json
{
  "success": true,
  "data": {},
  "message": "Operation successful",
  "pagination": {
    "cursor": "...",
    "has_more": true
  }
}
```

---

## ⚡ Redis Key Map

| Key Pattern | Purpose | TTL |
|---|---|---|
| `refresh:{userId}:{jti}` | Session store | 30d |
| `blacklist:{jti}` | Revoked tokens | 30d |
| `profile:{username}` | Public profile cache | 300s |
| `profile:own:{userId}` | Own profile cache | 300s |
| `profile:anon:{userId}` | Anon profile cache | 300s |
| `profile:mode:{userId}` | Active mode cache | 300s |
| `feed:explore:{cursor}` | Explore feed | 60s |
| `balance:{userId}` | Wallet balance | 5s |
| `call:rate:{userId}` | Call rate | 1hr |
| `call:state:{callId}` | Live call state | until end |
| `rl:{ip}` | Rate limit counter | 15min |

---

## 📊 Database Schema Overview

```
users ──────────────────────────────────────────────┐
  │                                                  │
  ├── profiles (1:1)                                 │
  │     └── follows (M:M via profiles)               │
  │                                                  │
  ├── anonymous_profiles (1:1, real_user_id hidden)  │
  │                                                  │
  ├── posts ─── reactions                            │
  │         └── comments                             │
  │                                                  │
  ├── wallet_transactions                            │
  │                                                  │
  └── calls ─── call_rates                          │
                                                     │
[RLS policies enforce row-level access per user_id]─┘
```

---

## 🧑‍💻 Developer

**Shaon Kabir** — `@shaonkabir8`

Solo developer. Night owl 🦉. Building the platform nobody built yet.

> *"Backend-first. Ship clean. No shortcuts."*

---

<div align="center">

**[⭐ Star this repo](https://github.com/shaonkabir8/uzoha-backend)** if you find it useful.

`uzoha-backend` · Node.js 20 · ESM · RS256 · RLS · Production-grade

</div>
