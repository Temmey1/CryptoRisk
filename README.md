# CryptoRisk — Data-Driven Crypto Risk Analysis Platform

> ⚠️ **DISCLAIMER: This is NOT financial advice.** CryptoRisk provides algorithmic risk estimates based on publicly available data for informational purposes only. Always do your own research before investing. Crypto is highly speculative.

---

## 🚀 Features

- **7-Factor Risk Scoring Engine** — Liquidity, Volume Trend, Market Cap, Volatility, Token Age, Community, Dev Activity
- **Transparent Breakdowns** — Every score explained factor-by-factor
- **Live Market Data** — CoinGecko (prices, market cap, volume) + Dexscreener (DEX liquidity)
- **Safety Signals Panel** — Per-coin liquidity strength, volatility warnings, suspicious activity flags
- **Alert System** — Email alerts for volume spikes, new listings, risk changes, price moves
- **Watchlist** — Session-based coin tracking
- **Filtering & Discovery** — By risk level, volume, market cap, search
- **Dark Mode UI** — Fintech-grade responsive design
- **Response Caching** — TTL-based in-memory cache to reduce API calls
- **MongoDB integration** — Alerts + Watchlist persistence

---

## 🏗 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 14 (App Router), React, TypeScript, Tailwind CSS |
| Backend | Next.js API Routes |
| Database | MongoDB via Mongoose |
| Data Sources | CoinGecko API, Dexscreener API |
| Charts | Recharts |
| Email | Nodemailer |
| Deployment | Vercel-optimized |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx                   # Landing page
│   ├── dashboard/page.tsx         # Markets dashboard
│   ├── coin/[id]/page.tsx         # Coin detail page
│   ├── alerts/page.tsx            # Alert management
│   ├── watchlist/page.tsx         # Saved coins
│   └── api/
│       ├── coins/route.ts         # GET /api/coins (list with risk scores)
│       ├── coins/[id]/route.ts    # GET /api/coins/:id (detail)
│       ├── risk/route.ts          # GET /api/risk (summaries)
│       ├── alerts/route.ts        # GET/POST/DELETE /api/alerts
│       └── watchlist/route.ts     # GET/POST/DELETE /api/watchlist
├── components/
│   ├── layout/                    # Navbar, Disclaimer footer
│   ├── ui/                        # RiskBadge, TagBadge, StatCard, Skeleton
│   ├── charts/                    # PriceChart, VolumeChart, SparklineChart
│   ├── risk/                      # CoinCard, RiskScoreCard, SafetySignals
│   └── alerts/                    # AlertForm
├── lib/
│   ├── api/                       # coingecko.ts, dexscreener.ts (API clients)
│   ├── services/                  # riskEngine.ts, alertService.ts
│   ├── db/                        # mongoose.ts, models.ts
│   └── utils/                     # cache.ts, format.ts
├── hooks/                         # useCoins.ts, useWatchlist.ts
├── types/index.ts                 # All TypeScript types
└── config/constants.ts
```

---

## ⚙️ Setup Instructions

### 1. Clone & Install

```bash
git clone <your-repo>
cd cryptorisk
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in the values:

```env
# Required: MongoDB connection string
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/cryptorisk

# Required: NextAuth (generate with: openssl rand -base64 32)
NEXTAUTH_SECRET=your-secret-here
NEXTAUTH_URL=http://localhost:3000

# Optional: CoinGecko Pro API key (for higher rate limits)
COINGECKO_API_KEY=

# Optional: Email alerts (Gmail App Password recommended)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=CryptoRisk Alerts <alerts@yourdomain.com>

# Cache TTL in seconds (default: 60)
CACHE_TTL=60
```

### 3. MongoDB Setup

**Option A: MongoDB Atlas (Recommended)**
1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free cluster
3. Get your connection string
4. Whitelist `0.0.0.0/0` for Vercel IP access

**Option B: Local MongoDB**
```bash
# Install MongoDB locally
brew install mongodb-community  # macOS
# or use Docker
docker run -d -p 27017:27017 mongo:7
```

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🚢 Deploy to Vercel

### One-click deploy:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

### Manual:

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables
vercel env add MONGODB_URI
vercel env add NEXTAUTH_SECRET
vercel env add NEXTAUTH_URL
# ... etc
```

Or set them in the Vercel dashboard under **Project → Settings → Environment Variables**.

---

## 🔌 API Reference

### `GET /api/coins`
Returns enriched coin list with risk scores.

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `riskLevel` | `low\|medium\|high` | - | Filter by risk level |
| `search` | string | - | Search by name/symbol |
| `sort` | string | `market_cap_desc` | Sort order |
| `page` | number | `1` | Page number |
| `pageSize` | number | `20` | Results per page (max 50) |

### `GET /api/coins/:id`
Returns full coin detail, price history, risk score, DEX data.

### `GET /api/risk?type=global`
Returns global crypto market stats.

### `GET /api/risk?type=summary`
Returns risk distribution summary across top 50 coins.

### `POST /api/alerts`
Create an alert subscription.

```json
{
  "email": "user@example.com",
  "alertType": "volume_spike",
  "coinId": "bitcoin",
  "coinName": "Bitcoin",
  "threshold": 20
}
```

### `GET /api/alerts?email=user@example.com`
List alerts for an email.

### `DELETE /api/alerts?id=<alertId>`
Delete/deactivate an alert.

### `GET/POST/DELETE /api/watchlist`
Session-based watchlist management.

---

## 🧮 Risk Score Methodology

The risk engine calculates a **weighted score from 0–100** (higher = riskier):

| Factor | Weight | What it measures |
|--------|--------|-----------------|
| Volatility | 20% | Price swing severity (24h + 7d) |
| Liquidity | 20% | DEX liquidity + volume/market cap ratio |
| Volume Trend | 15% | Volume health + pump detection |
| Market Cap | 15% | Size stability proxy |
| Token Age | 10% | Genesis date or DEX creation date |
| Community | 10% | Twitter + Telegram + Reddit followers |
| Dev Activity | 10% | GitHub commits, stars, issue resolution |

**Risk Levels:**
- 🟢 Low Risk: 0–34
- 🟡 Medium Risk: 35–64
- 🔴 High Risk: 65–100

---

## 📧 Email Alerts Setup (Gmail)

1. Enable 2FA on your Google account
2. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
3. Generate an App Password for "Mail"
4. Use that as `EMAIL_PASS` in your env

---

## 🔮 Roadmap

- [ ] Telegram alert delivery
- [ ] User authentication (NextAuth)
- [ ] Persistent cross-device watchlist
- [ ] Portfolio tracker
- [ ] Webhook alerts
- [ ] Historical risk score tracking
- [ ] Mobile app (React Native / Expo)

---

## ⚠️ Legal

This platform is for **informational and educational purposes only**. Risk scores are algorithmic estimates and should not be construed as financial advice. The creators assume no liability for financial decisions made based on this platform's data.
