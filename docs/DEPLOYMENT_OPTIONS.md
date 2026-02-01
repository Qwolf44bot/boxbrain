# Box Brain Deployment Guide

## Quick Start (Recommended: Render)

### Step 1: Push to GitHub
```bash
cd projects/BoxBrain/src/Inventory-Sage
git remote add origin https://github.com/YOUR_USERNAME/boxbrain.git
git push -u origin main
```

### Step 2: Deploy to Render
1. Go to https://dashboard.render.com
2. Click "New" → "Blueprint"
3. Connect your GitHub repo
4. Render will auto-detect `render.yaml`
5. Add environment variables (see below)
6. Click "Apply"

### Step 3: Add Environment Variables
In Render dashboard, add these secrets:

| Variable | Value | Where to get it |
|----------|-------|-----------------|
| `OPENAI_API_KEY` | `sk-...` | https://platform.openai.com/api-keys |
| `SESSION_SECRET` | (random 32+ chars) | `openssl rand -hex 32` |
| `STRIPE_SECRET_KEY` | `sk_live_...` or `sk_test_...` | https://dashboard.stripe.com/apikeys |
| `STRIPE_PUBLISHABLE_KEY` | `pk_live_...` or `pk_test_...` | Same as above |
| `VITE_STRIPE_PUBLIC_KEY` | Same as publishable | For frontend |

### Step 4: Configure Domain
1. In Render, go to your web service → Settings → Custom Domains
2. Add `boxbrain.tech`
3. Update DNS at your registrar:
   - **Type:** CNAME
   - **Name:** @ (or www)
   - **Value:** `your-app.onrender.com`

---

## Alternative: Railway

### Deploy to Railway
1. Go to https://railway.app
2. Click "New Project" → "Deploy from GitHub"
3. Select your repo
4. Railway auto-detects Node.js
5. Add PostgreSQL service
6. Set environment variables
7. Deploy

### Railway Environment Variables
Same as Render, plus:
- `DATABASE_URL` is auto-provisioned by Railway

---

## Alternative: Self-Host (Mac Mini)

### Run Locally
```bash
cd projects/BoxBrain/src/Inventory-Sage

# Set environment
export DATABASE_URL="postgresql://homebot@localhost:5432/boxbrain"
export SESSION_SECRET="your-secret-here"
export OPENAI_API_KEY="sk-..."
export PORT=3001

# Build and start
npm run build
npm start
```

### Expose with Tailscale (Recommended)
1. Install Tailscale on Mac Mini
2. Enable Tailscale Funnel:
   ```bash
   tailscale funnel 3001
   ```
3. Access at `https://your-machine.ts.net`

### Expose with Cloudflare Tunnel
1. Install cloudflared
2. Create tunnel: `cloudflared tunnel create boxbrain`
3. Route traffic: `cloudflared tunnel route dns boxbrain boxbrain.tech`
4. Run: `cloudflared tunnel run --url localhost:3001 boxbrain`

---

## Environment Variables Reference

### Required
| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `SESSION_SECRET` | Random string for session encryption |
| `OPENAI_API_KEY` | For AI image analysis |

### Optional (Payments)
| Variable | Description |
|----------|-------------|
| `STRIPE_SECRET_KEY` | Stripe API secret key |
| `STRIPE_PUBLISHABLE_KEY` | Stripe public key |
| `VITE_STRIPE_PUBLIC_KEY` | Same as publishable (for Vite) |
| `STRIPE_WEBHOOK_SECRET` | For webhook verification |

### Optional (Email - Future)
| Variable | Description |
|----------|-------------|
| `BREVO_API_KEY` | For transactional emails |
| `FROM_EMAIL` | Sender email address |

---

## Stripe Setup

### For Testing (Recommended First)
1. Use test keys (`sk_test_...`, `pk_test_...`)
2. Test card: `4242 4242 4242 4242`
3. Any future date, any CVC

### For Production
1. Complete Stripe account verification
2. Switch to live keys
3. Set up webhook:
   - URL: `https://boxbrain.tech/api/stripe/webhook`
   - Events: `checkout.session.completed`

---

## DNS Configuration

### If using Render
```
Type: CNAME
Name: @
Value: your-app.onrender.com
TTL: Auto
```

### If using Railway
```
Type: CNAME
Name: @
Value: your-app.up.railway.app
TTL: Auto
```

### If self-hosting with Cloudflare
```
Type: CNAME
Name: @
Value: your-tunnel-id.cfargotunnel.com
TTL: Auto
Proxy: Yes (orange cloud)
```

---

## Troubleshooting

### "Database connection failed"
- Check `DATABASE_URL` format: `postgresql://user:pass@host:5432/dbname`
- Ensure database exists and is accessible

### "OpenAI API error"
- Verify `OPENAI_API_KEY` is correct
- Check API key has GPT-4 Vision access
- Ensure billing is set up on OpenAI

### "Stripe webhook failing"
- Verify `STRIPE_WEBHOOK_SECRET` matches dashboard
- Check webhook URL is correct
- Ensure HTTPS is working

### "Session not persisting"
- Set `SESSION_SECRET` to a stable value
- Don't change it between deploys

---

## Live Chat Setup (Crisp - Free Tier)

### Step 1: Create Crisp Account
1. Go to https://crisp.chat
2. Sign up (free tier includes 2 seats)
3. Create a new website for "Box Brain"
4. Copy your Website ID (looks like: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`)

### Step 2: Add to App
Add this script to `client/index.html` before `</body>`:
```html
<!-- Crisp Live Chat -->
<script type="text/javascript">
  window.$crisp=[];window.CRISP_WEBSITE_ID="YOUR_WEBSITE_ID";
  (function(){d=document;s=d.createElement("script");
  s.src="https://client.crisp.chat/l.js";s.async=1;
  d.getElementsByTagName("head")[0].appendChild(s);})();
</script>
```

### Step 3: Configure (Optional)
In Crisp dashboard:
- Set business hours
- Add canned responses for common questions
- Enable email forwarding when offline
- Customize chat widget colors to match brand (#3b82f6)

---

## Post-Deployment Checklist

- [ ] App loads at boxbrain.tech
- [ ] Can create new account
- [ ] Can log in
- [ ] Can create location/room/container
- [ ] AI scanning works (uses credits)
- [ ] Stripe checkout works
- [ ] Credits are added after purchase
- [ ] Mobile PWA install works

---

*Deployment guide v1.0 — February 2026*
