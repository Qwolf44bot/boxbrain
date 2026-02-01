# Box Brain Pricing Strategy

## Executive Summary
Credit-based freemium model that converts casual users to paying customers through demonstrated AI value.

---

## Pricing Tiers

### Free Tier
- **10 credits** on signup (one-time)
- 1 credit = 1 AI scan
- Full app access (manual entry unlimited)
- Goal: Let users experience the AI magic

### Credit Packs (One-time Purchase)
| Pack | Credits | Price | Per Credit | Savings |
|------|---------|-------|------------|---------|
| Starter | 50 | $4.99 | $0.10 | — |
| Popular | 150 | $9.99 | $0.067 | 33% |
| Power User | 500 | $24.99 | $0.05 | 50% |
| Bulk | 1,500 | $49.99 | $0.033 | 67% |

### Subscription (Future)
| Plan | Credits/mo | Price | Per Credit |
|------|------------|-------|------------|
| Basic | 100 | $7.99/mo | $0.08 |
| Pro | 500 | $19.99/mo | $0.04 |
| Family | 1,500 | $39.99/mo | $0.027 |

---

## Why This Model Works

### 1. Low Barrier to Entry
- Free credits let users try before buying
- No credit card required to start
- Reduces friction for word-of-mouth growth

### 2. Value-Based Pricing
- Users pay for AI scans (the "magic")
- Manual entry is always free
- Power users naturally convert

### 3. Unit Economics
| Metric | Value |
|--------|-------|
| OpenAI GPT-4o cost per scan | ~$0.01-0.02 |
| Our price per scan (avg) | ~$0.05 |
| Gross margin | 60-75% |

### 4. Conversion Funnel
```
Free signup (10 credits)
    ↓ 40% use all credits
First purchase (50-150 credits)
    ↓ 30% repurchase
Power user (500+ credits)
    ↓ 20% subscribe (future)
Family plan
```

---

## Competitive Positioning

| Competitor | Model | Our Advantage |
|------------|-------|---------------|
| Sortly | $9/mo subscription | Pay only for what you use |
| Encircle | Enterprise pricing | Consumer-friendly pricing |
| Spreadsheets | Free but manual | AI does the work |

---

## Revenue Projections (Year 1)

| Metric | Conservative | Moderate | Aggressive |
|--------|-------------|----------|------------|
| Signups | 5,000 | 15,000 | 50,000 |
| Conversion | 5% | 8% | 12% |
| Paying users | 250 | 1,200 | 6,000 |
| ARPU | $15 | $20 | $25 |
| Revenue | $3,750 | $24,000 | $150,000 |

---

## Implementation Notes

### Stripe Integration
- Already configured in app
- Webhook handles credit delivery
- Supports future subscription expansion

### Credit Expiration
- Credits never expire (builds trust)
- Consider 12-month expiry for subscriptions

### Referral Program (Future)
- Give 10, Get 10 credits
- Viral loop for growth

---

*Last updated: 2026-02-01*
