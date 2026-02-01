# Box Brain Financial Model

## 3-Year Projection Summary

| Metric | Year 1 | Year 2 | Year 3 |
|--------|--------|--------|--------|
| Total Users | 10,000 | 50,000 | 200,000 |
| Paying Users | 800 | 6,000 | 30,000 |
| Conversion Rate | 8% | 12% | 15% |
| Revenue | $16,000 | $180,000 | $1,200,000 |
| Gross Profit | $11,200 | $135,000 | $960,000 |
| Gross Margin | 70% | 75% | 80% |

---

## Revenue Model

### Credit Pack Distribution (Projected)
| Pack | Price | % of Sales | Avg Credits |
|------|-------|------------|-------------|
| Starter (50) | $4.99 | 40% | 50 |
| Popular (150) | $9.99 | 35% | 150 |
| Power User (500) | $24.99 | 20% | 500 |
| Bulk (1500) | $49.99 | 5% | 1500 |

**Blended ARPU:** $20/paying user (Year 1)
**Repeat Purchase Rate:** 40% (Year 1) → 60% (Year 3)

---

## Cost Structure

### Variable Costs (Per AI Scan)
| Component | Cost |
|-----------|------|
| OpenAI GPT-4o API | $0.015 |
| Image storage (S3) | $0.002 |
| Bandwidth | $0.001 |
| **Total per scan** | **$0.018** |

### Fixed Costs (Monthly)
| Category | Year 1 | Year 2 | Year 3 |
|----------|--------|--------|--------|
| Hosting (Render/Railway) | $50 | $200 | $1,000 |
| Database | $20 | $100 | $500 |
| Email service (Brevo) | $0 | $25 | $100 |
| Domain + SSL | $3 | $3 | $3 |
| Stripe fees (2.9%+$0.30) | Variable | Variable | Variable |
| **Total Fixed** | **$73/mo** | **$328/mo** | **$1,603/mo** |

---

## Unit Economics

### Per Customer Analysis
| Metric | Value |
|--------|-------|
| Customer Acquisition Cost (CAC) | $5-15 |
| Average Revenue Per User (ARPU) | $20 |
| Gross Margin | 70% |
| Lifetime Value (LTV) | $50 |
| LTV:CAC Ratio | 3.3-10x |

### Break-Even Analysis
- **Fixed costs:** ~$900/year (Year 1)
- **Contribution margin:** $14/user ($20 × 70%)
- **Break-even users:** 65 paying customers

---

## Monthly Projections (Year 1)

| Month | Signups | Paying | Revenue | AI Costs | Net |
|-------|---------|--------|---------|----------|-----|
| 1 | 200 | 16 | $320 | $48 | $272 |
| 2 | 350 | 28 | $560 | $84 | $476 |
| 3 | 500 | 40 | $800 | $120 | $680 |
| 4 | 700 | 56 | $1,120 | $168 | $952 |
| 5 | 900 | 72 | $1,440 | $216 | $1,224 |
| 6 | 1,100 | 88 | $1,760 | $264 | $1,496 |
| 7 | 1,200 | 96 | $1,920 | $288 | $1,632 |
| 8 | 1,300 | 104 | $2,080 | $312 | $1,768 |
| 9 | 1,200 | 96 | $1,920 | $288 | $1,632 |
| 10 | 1,000 | 80 | $1,600 | $240 | $1,360 |
| 11 | 900 | 72 | $1,440 | $216 | $1,224 |
| 12 | 750 | 60 | $1,200 | $180 | $1,020 |
| **Total** | **10,100** | **808** | **$16,160** | **$2,424** | **$13,736** |

*Note: Seasonal bump in summer (moving season)*

---

## Scenario Analysis

### Conservative (50% of projections)
| Year | Users | Revenue | Notes |
|------|-------|---------|-------|
| 1 | 5,000 | $8,000 | Slow organic growth |
| 2 | 25,000 | $90,000 | Word of mouth |
| 3 | 100,000 | $600,000 | One partnership |

### Moderate (Base case)
| Year | Users | Revenue | Notes |
|------|-------|---------|-------|
| 1 | 10,000 | $16,000 | Targeted marketing |
| 2 | 50,000 | $180,000 | Multiple channels |
| 3 | 200,000 | $1.2M | Partnerships + viral |

### Aggressive (200% of projections)
| Year | Users | Revenue | Notes |
|------|-------|---------|-------|
| 1 | 20,000 | $32,000 | Viral TikTok moment |
| 2 | 100,000 | $360,000 | Storage partnerships |
| 3 | 500,000 | $3M | Market leader |

---

## Key Metrics to Track

### Growth Metrics
- Monthly Active Users (MAU)
- Daily Active Users (DAU)
- New signups / week
- Organic vs. paid acquisition

### Engagement Metrics
- Scans per user per month
- Items cataloged per user
- Search queries per user
- Session duration

### Revenue Metrics
- Monthly Recurring Revenue (MRR)
- Average Revenue Per User (ARPU)
- Conversion rate (free → paid)
- Churn rate (monthly)

### Efficiency Metrics
- Customer Acquisition Cost (CAC)
- Lifetime Value (LTV)
- Payback period
- Gross margin

---

## Funding Requirements

### Bootstrapped Path
- Current burn: ~$100/mo (hosting + AI)
- Runway: Indefinite at low scale
- Break-even: 65 paying users

### Funded Path ($250K)
| Allocation | Amount | Purpose |
|------------|--------|---------|
| Engineering | $125K | Full-time dev for 12 months |
| Marketing | $75K | Paid acquisition + content |
| Infrastructure | $37.5K | Scale hosting + AI costs |
| Buffer | $12.5K | Legal, misc |

### Expected Outcomes (Funded)
- 50,000 users in 12 months
- $50K MRR by month 12
- Ready for Series A

---

## Assumptions & Risks

### Key Assumptions
1. GPT-4o pricing remains stable
2. 8% free-to-paid conversion (industry avg: 2-5%)
3. 40% repeat purchase rate
4. $5-15 CAC via targeted channels

### Risks & Mitigations
| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| OpenAI price increase | Medium | High | Multi-provider fallback |
| Low conversion | Medium | High | Optimize onboarding |
| Competition | Low | Medium | First-mover advantage |
| Platform dependency | Low | High | PWA + native apps |

---

*Financial model v1.0 — February 2026*
*Assumptions should be validated with real user data*
