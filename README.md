# Portfolio Story Mapping

A Rally Custom View widget that displays a **two-panel portfolio story map**: a list of
Epics on the left and a themed swimlane grid of their child Features on the right.

![Portfolio Story Mapping screenshot](docs/screenshot.png)

---

## What this widget does

Select an Epic in the left panel. Its child Features (MMFs) appear as **swim lane rows**
across the right panel. Columns are derived dynamically from the **Theme** field on each
Feature. Features with no Theme appear in the "No Entry" column.

Drag a Feature card to a different column to change its Theme in Rally.

---

## Layout

```
┌─────────────────┬──────────────────────────────────────────────────────┐
│  Epics          │  Feature (MMF) ↓    No Entry │ UX │ Backend │ Data  │
│  ─────────      │  ──────────────────────────────────────────────────  │
│  E5001 ●        │  F6001 Sign-Up…               ■                      │
│  E5002          │  F6002 Welcome…               ■                      │
│  E5003          │  F6003 Wizard…                         ■             │
│                 │  F6004 Trial…        ■                               │
└─────────────────┴──────────────────────────────────────────────────────┘
```

- **Left panel** — list of Epics (or Themes, configurable). Click to select.
- **Right panel** — each row is a Feature/MMF. Each column is a Theme value.
  Drag a Feature card left/right to update its Theme field in Rally.

---

## Features

- Epic picker — select any Epic to see its child Features
- Theme columns — derived dynamically from Feature.Theme; no configuration needed
- Drag and drop — drag Feature cards between Theme columns; Rally is updated on drop
- Deep links — FormattedID links open the artifact detail page in Rally
- Empty states — clear messages when no epics, no features, or no epic selected
- Error display — Rally API errors shown inline without crashing

---

## Setup

For end-to-end setup — Rally API key, auth configuration, dev harness, and deployment —
see **[docs/setup-guide.md](docs/setup-guide.md)**.

Quick start once auth is configured:

```bash
npm install
npm run dev         # Dev server (mock data) at http://localhost:5175
npm run build       # Production IIFE bundle (live Rally data)
npm run build:mock  # Mock bundle (no Rally credentials needed)
npm run typecheck   # TypeScript check
npx widget-ai deploy  # Build + deploy to Rally as a Custom View
```

---

## Settings

| Setting | Default | Description |
|---------|---------|-------------|
| Top-Level Portfolio Item Type | Epic | Item type shown in the left panel |
| Child Portfolio Item Type | Feature | Item type shown as swim lane rows |
| Include Child Projects | true | Whether to scope down to child projects |

---

## Source

- `src/App.tsx` — Main widget component (EditMode settings + ViewMode layout)
- `src/types.ts` — `EpicItem`, `FeatureItem`, `StoryMappingDataProvider`, `StoryMappingSettings`
- `src/data-provider.ts` — Live Rally WSAPI provider
- `src/mock-data.ts` — 3 Epics × 3–4 Features each, spanning 4 themes
- `src/hooks/useStoryMapData.ts` — `useEpics` and `useFeatures` data-fetching hooks
- `src/components/EpicList.tsx` — Left panel Epic picker
- `src/components/StoryMap.tsx` — Right panel swimlane grid with drag-drop
- `src/components/FeatureCard.tsx` — Individual Feature card
- `src/main.tsx` — Entry point, mock/live branching

---

## Legacy Reference

This widget is a React port of the `PortfolioStoryMapping-App` ExtJS Custom Page app.

Legacy behavior (from the HTML source):
- Left panel: one-column CardBoard of Epics — click to select
- Right panel: on Epic selection, loads child Features (MMFs), derives unique Themes,
  builds a CardBoard header row (columns only, no cards) + one CardBoard per MMF row
- Drag-drop between theme columns updates the Feature's Parent and Theme via WSAPI
- "Add New Feature" button at the top of the right panel sets Parent to the first MMF

Legacy source: `code-viewer/dist/apps-html/PortfolioStoryMapping-App-20260412-213615.html`

### What changed in this port

| Legacy | React port |
|--------|------------|
| ExtJS CardBoard with separate header + per-MMF cardboards | Single `StoryMap` component with a sticky header row and swim lane rows |
| Click-to-select with CSS class toggle (`card-selected`) | State-managed selection with `aria-current` and blue border |
| `Rally.ui.AddNew` button | Not included — adding features is out of scope for a read/rearrange widget |
| Theme columns derived at runtime from Feature.Theme | Same — `deriveThemeColumns()` builds columns from loaded data |
| Drag-drop moves cards and updates Parent + Theme | Drag-drop updates Theme only (parent assignment via "Add New" removed) |
