# Wall Calendar v2 — Full-Featured Interactive Calendar

A production-grade, animated wall calendar built with React 18 + Framer Motion.

---

## Quick Start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build
npm run preview    # preview production build
```

---

## Feature Inventory

### 🏆 Core
| Feature | Detail |
|---|---|
| Wall Calendar Aesthetic | Binding rings, hero art panel, paper-texture card, physical shadow |
| Date Range Selection | Click start → hover preview → click end |
| Notes System | Monthly memo + per-range note + per-day note (via modal) |
| Responsive Design | Desktop side-by-side / tablet+mobile fully stacked |

### 🚀 High-Impact
| Feature | Detail |
|---|---|
| Hover Range Preview | Ghost range appears as you move cursor — premium UX |
| LocalStorage Persistence | Events, notes, settings, selection all survive page refresh |
| Framer Motion Animations | Page-flip hero, grid slide transition, staggered day entrance, selection spring, modal scale |
| Per-Month Color Themes | 12 unique gradients + accent + tint that drive the entire UI |
| Today Highlight | Ring border + accent text + special treatment |

### ✨ Bonus
| Feature | Detail |
|---|---|
| Event System | Add titled events with 6 categories (Work, Personal, Health, Birthday, Travel, Other) |
| Event Modal | Double-click any day — add/delete events + day-specific note in a tabbed modal |
| Moon Phase Indicators | Calculated moon phase symbol on days 1, 8, 15, 22, 29 |
| ISO Week Numbers | Toggle-able week number column |
| Weather Widget | Mock 5-day forecast in the hero sidebar |
| Search | Press `/` to open fuzzy search across all events and notes |
| Dark Mode | Full dark theme toggle, persisted to localStorage |
| Keyboard Navigation | `←` `→` months · `T` today · `/` search · `Esc` clear selection |
| Category Stats Bar | Live count of events per category at the bottom |
| Print View | `Ctrl+P` or toolbar button — clean printable layout via @media print |
| Night Counter | Hero panel shows nights for selected range |
| Holiday Markers | US public holidays with emoji badges on day cells |
| Settings persistence | Week numbers, moon phases, dark mode all saved |

---

## Architecture

```
src/
├── components/WallCalendar/
│   ├── index.jsx           ← Main component (state, layout, all sub-views)
│   ├── MonthIllustration.jsx ← 12 hand-crafted SVG artworks
│   ├── EventModal.jsx      ← Add/delete events + day note
│   └── WallCalendar.css    ← All styles (dark mode, print, responsive)
├── hooks/
│   └── useLocalStorage.js  ← Typed localStorage hook
├── utils/
│   └── dateUtils.js        ← Date math, ISO weeks, moon phases, range logic
├── data/
│   └── calendarData.js     ← Themes, holidays, categories, mock weather
├── App.jsx
└── main.jsx
```

### State Map
```
viewMonth / viewYear     → navigation
selStart / selEnd        → persisted range endpoints { y, m, d }
hovDay                   → hover preview target
events                   → { "2026-04-08": [{id, title, category}] }
monthNotes               → { "2026-3": "text", "range-...": "text" }
dayNotes                 → { "2026-04-08": "text" }
isDark                   → boolean
showWeekNums / showMoon  → boolean toggles
activeModal              → { y, m, d } | null
```

### Animation System (Framer Motion)
| Interaction | Animation |
|---|---|
| Month change | Hero: `rotateY` + `opacity` flip · Grid: `x` slide |
| Day cells | Staggered `scale` + `opacity` spring (0.012s per cell) |
| Range endpoint | `layoutId` spring circle transition |
| Event in modal | `x` slide in · `x` slide out on delete |
| Modal | `scale(0.96)` + `y(24)` spring entrance |
| Search panel | `y(-12)` + `opacity` drop-in |

### Theming
Each month has `{ primary, accent, light, dark, gradient }`. The gradient drives the hero background; accent drives selection circles, focus rings, and tints. Everything is scoped via CSS custom properties (`--wc-a`, `--wc-l`, `--wc-p`) so theme changes are instant.

---

## Design Decisions

1. **Playfair Display** — editorial serif for month name and section headers; echoes the elegance of a printed calendar
2. **JetBrains Mono** — technical precision for dates, years, labels, keybinding hints
3. **Inter** — neutral body font for prose, event titles, notes
4. **No UI library** — every component is custom; demonstrates CSS architecture mastery
5. **Framer Motion `layoutId`** — range selection endpoints transition smoothly even when re-rendered across cells
6. **Week rows** instead of a flat 42-cell grid — enables ISO week number column cleanly
7. **Double-click** for event modal — single-click stays lightweight for range selection; double-click for deeper intent
8. **Mock weather** — positioned in the hero sidebar to complete the "daily planner wall calendar" metaphor

---

## Browser Support

Chrome 90+, Firefox 88+, Safari 14+, Edge 90+.  
Uses: CSS Grid, `aspect-ratio`, CSS Custom Properties, `color-mix()`, `backdrop-filter`.
