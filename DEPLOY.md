# Deployment Guide

Pick one. All three are free for this project's traffic level, and **none require any environment variables or API keys**.

---

## ⚡ Option 1 — Vercel (recommended, ~2 min)

### CLI

```bash
cd flatmate-finder
npx vercel --prod
```

Follow the prompts:
- Sign in (GitHub / GitLab / email)
- Confirm the project settings (Vercel auto-detects Vite via `vercel.json`)
- Done. Live URL printed in the terminal.

### Web UI

1. Push the project to a GitHub repo.
2. Go to [vercel.com/new](https://vercel.com/new) → import the repo.
3. Accept all defaults. Deploy.

---

## 🟢 Option 2 — Netlify

### CLI

```bash
cd flatmate-finder
npx netlify-cli deploy --build --prod
```

### Web UI (Drop)

```bash
npm run build
```

Then drag the `dist/` folder onto [app.netlify.com/drop](https://app.netlify.com/drop).

### Web UI (Git)

1. Push to GitHub.
2. [app.netlify.com/start](https://app.netlify.com/start) → import repo.
3. Build settings are auto-filled from `netlify.toml`. Deploy.

---

## 🐙 Option 3 — GitHub Pages

The workflow at `.github/workflows/deploy.yml` will build and publish on every push to `main`.

1. Push the project to a GitHub repo.
2. Repo **Settings → Pages** → set **Source** to **"GitHub Actions"**.
3. Add `base: '/<repo-name>/'` to `vite.config.js` (GH Pages serves from a subpath):

   ```js
   export default defineConfig({
     plugins: [react()],
     base: '/flatmate-finder/',
   });
   ```

4. Commit and push. Workflow runs automatically. Live at `https://<username>.github.io/<repo>/`.

> The existing workflow file references `VITE_GOOGLE_MAPS_API_KEY` secrets — those are now harmless (unused). You can delete those lines if you want a cleaner workflow.

---

## Comparison

| Host | Setup | Custom domain | Best for |
|------|-------|---------------|----------|
| **Vercel** | 2 min | Free | Fastest path to live URL |
| **Netlify** | 3 min | Free | If you already use Netlify |
| **GH Pages** | 5 min | Free | If everything lives in Git |

---

## After deploying

No post-deploy steps needed. The map works immediately — tiles load from CARTO/OSM (both free, no keys).

If you see **blank tiles** in production, check:
1. Browser console for mixed-content warnings (shouldn't happen — we use HTTPS tile URLs)
2. That CARTO isn't rate-limiting (very rare at this scale; fallback option: OSM tiles in `MapView.jsx`)
