# Setup Guide

End-to-end setup for the Portfolio Story Mapping widget — auth, dev harness,
auto-deploy. Adapted from the `wsjf-grid` setup guide.

## Prerequisites

- Node 18+ and npm
- A Rally workspace and project you can access
- A Rally API key (instructions below)

## 1. Generate a Rally API key

1. Sign in to Rally.
2. Open the API key page: **<https://rally1.rallydev.com/#/api_key>** (or click your avatar → API Keys).
3. Click **Create**, give the key a name (e.g. `widget-dev`), pick the workspaces it can access, and copy the full key. It starts with `_` and is ~43 chars long.
4. Treat it like a password — don't paste it into anything that gets committed.

## 2. Configure auth (pick one)

The Vite dev server proxies `/slm/*` (WSAPI) to Rally. It needs a server URL and an API
key. You have two options — they are read in this order, first non-empty wins:

### Option A — `auth.json` (per-widget, gitignored)

Create `auth.json` in the widget folder:

```json
{
  "server": "https://rally1.rallydev.com",
  "apiKey": "_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
}
```

`auth.json` is in the root `.gitignore`, so it never gets committed.

### Option B — environment variables / `.env.local`

Set them in your shell:

```bash
export RALLY_SERVER=https://rally1.rallydev.com
export RALLY_API_KEY=_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

…or drop a gitignored `.env.local` in the widget folder:

```dotenv
RALLY_SERVER=https://rally1.rallydev.com
RALLY_API_KEY=_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

> **Restart `npm run dev` after changing either source.** Vite reads them at startup.

## 3. Run the dev server

```bash
npm run dev
```

The terminal prints a URL (default `http://localhost:5175`). Open it in any browser.

### What you'll see (mock data)

By default the dev server uses mock data (three Epics with Feature swim lanes). To switch
to live Rally data, append `?live=true` to the URL:

```
http://localhost:5175/?live=true
```

Live mode requires auth from step 2. The widget loads Epics from the current project
scope. Click any Epic to load its child Features as swim lane rows.

### DevHarness toolbar

When running on localhost, the SDK shows a thin toolbar at the top with:
- **Project picker** — change the Rally project scope; the epic list reloads
- **Gear (settings)** — toggle EditMode; the widget shows its settings panel

This is how you test the settings UI without deploying to Rally.

## 4. Deploy to Rally

```bash
npx widget-ai deploy
```

What it does, in order:

1. Runs `vite build` — emits a single `dist/app.js` IIFE with all styles inlined.
2. Wraps it in a minimal HTML doc that loads React from a CDN.
3. Reads `rally.config.json` for the widget name and target workspace.
4. Reads `auth.json` for credentials.
5. Hits the WSAPI Custom HTML Widget catalog and either creates or updates the Custom View.
6. Prints the Rally URL where the deployed widget can be opened.

> The deploy CLI requires `auth.json` — it does not read env vars.

## 5. Using the widget in Rally

Once deployed, add the Custom View to any Custom Page in Rally.

**Settings (gear icon):**

| Setting | Description |
|---------|-------------|
| Top-Level Portfolio Item Type | Controls what appears in the left Epic picker (Epic or Theme) |
| Child Portfolio Item Type | Controls the swim lane rows (Feature or Epic) |
| Include Child Projects | Whether child project scope is applied |

**Story map interaction:**
- Click an item in the left panel to load its children in the right panel.
- Feature cards appear in the Theme column matching their `Theme` field value.
- Drag a Feature card to a different Theme column — the Theme updates in Rally on drop.

## 6. Iterate

| Task | Command / action |
|------|-----------------|
| Edit a component | `src/App.tsx` — Vite hot-reloads on save |
| Switch to a different project | DevHarness → Project picker |
| Open the settings UI | DevHarness → Gear button |
| Production build | `npm run build` |
| Deploy to Rally | `npx widget-ai deploy` |

---

## Reference

- [README.md](../README.md) — widget overview and feature list
- [Widget AI SDK docs](https://github.com/CustomAgile/widget-ai) — component reference
