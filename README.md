# 2D Uniform Editor · MVP

> Internal 2D customization tool for sports uniform factory. Select patterns, place elements (logos, text, numbers, lines) in rule-governed zones, and export designs.

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 19 + TypeScript + Vite |
| Styling | Tailwind CSS 4 |
| 2D Canvas | react-konva (Konva.js) |
| State | Zustand |
| Backend/DB | Supabase (optional — works offline with localStorage) |

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Configure Supabase
cp .env.example .env
# Edit .env with your Supabase URL and anon key

# 3. (Optional) Run SQL in Supabase Dashboard
# Execute supabase/schema.sql then supabase/seed.sql

# 4. Start dev server
npm run dev
# → http://localhost:5173
```

> **Note:** The app works without Supabase using localStorage fallback and mock data.

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_SUPABASE_URL` | Supabase project URL | No (mock data used) |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous key | No (localStorage fallback) |

## Project Structure

```
src/
├── components/
│   ├── editor/          # Canvas, panels, tools
│   └── layout/          # Sidebar, AppLayout
├── hooks/               # Validation, shortcuts, export
├── lib/                 # Supabase client, constants, mock data
├── pages/               # Dashboard, Editor, Designs
├── stores/              # Zustand (editor + designs)
└── types/               # TypeScript definitions
supabase/
├── schema.sql           # Database schema (6 tables)
└── seed.sql             # Demo data (hockey pattern + logos)
```

## Pages

| Route | Description |
|-------|-------------|
| `/` | Dashboard — stats, quick actions, pattern gallery |
| `/editor` | 2D Editor — 3-panel layout with canvas |
| `/designs` | Saved designs — list, duplicate, delete |

## Editor Features

- **4 views**: Front, Back, Left Sleeve, Right Sleeve
- **5 element types**: Logo, Text, Name, Number, Line
- **Zone rules**: Allowed types, scale limits, rotation, max count
- **Canvas**: Drag, resize, rotate with Konva Transformer
- **Layers**: Z-index ordering, lock, hide
- **Validation**: Real-time rule checking with actionable warnings
- **Export**: PNG per view, full JSON specification
- **Save**: Draft/completed status, version history
- **Keyboard shortcuts**: `Delete`, `Ctrl+Z`, `Ctrl+Y`, `Ctrl+D`

## Data Model

```
patterns → pattern_views → zones
                              ↓
designs → design_versions   [layers reference zones]
assets (logos/images)
```

## Design JSON Schema

```json
{
  "schema_version": "1.0",
  "pattern_id": "uuid",
  "views": [{ "view": "front", "layers": [...] }],
  "validation_summary": { "is_valid": true, "errors_count": 0 },
  "created_at": "ISO8601",
  "created_by": "dev-user-001"
}
```

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npx tsc --noEmit` | Type checking |

## Auth (Disabled)

Authentication is **not implemented** in this phase. All operations use `dev-user-001` as the local user ID. The schema is prepared for future multi-tenant support.
