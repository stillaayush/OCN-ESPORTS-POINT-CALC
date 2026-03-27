# ESPORTS CALC - Development Guidelines

## Project Overview

ESPORTS CALC is a professional tournament points calculator for esports games (BGMI, Valorant, Free Fire) built with Next.js 15, TypeScript, and Tailwind CSS.

## Architecture

### Core Principles

1. **Decoupled Logic**: Business logic in `/lib`, UI in `/components`
2. **Type Safety**: Full TypeScript coverage with strict mode
3. **Responsive Design**: Mobile-first approach with dark theme
4. **Data Persistence**: LocalStorage for offline capability

### File Organization

```
types/
  └── index.ts              # All TypeScript interfaces & types

lib/
  └── games.ts              # Game configs, point calculations, validation

components/
  ├── ResultForm.tsx        # Match submission form
  └── StandingsTable.tsx    # Standings leaderboard

app/
  ├── page.tsx              # Main dashboard
  ├── layout.tsx            # Root layout
  └── globals.css           # Global styles
```

## Key Components

### Types (types/index.ts)

- `GameType`: Union of supported games ('BGMI' | 'Valorant' | 'Free Fire')
- `GameConfig`: Configuration for each game (point systems, max teams)
- `Team`: Aggregated team statistics
- `MatchEntry`: Individual match record
- `StandingsData`: Typed standings structure

### Games Module (lib/games.ts)

**Exports:**
- `GAME_CONFIGS`: Game configuration dictionary
- `calculateMatchPoints()`: Core calculation function
- `validateMatchData()`: Input validation

**Point Calculation Formula:**
```
Total Points = Placement Points + (Kills × Kill Points)
```

### Components

#### ResultForm.tsx
- Collects: Game, Team Name, Placement, Kills
- Validates input against game rules
- Emits `MatchEntry` via `onSubmit` callback
- Styling: Dark theme, neon cyan accents

#### StandingsTable.tsx
- Displays sorted teams by total points
- Shows medals for top 3
- Displays: Rank, Name, Kills, Placement Points, Total Points
- Responsive table with stats summary

## UI/UX Standards

### Color Palette

- **Background**: `bg-black`, `slate-950`, `slate-900`
- **Primary Accent**: Cyan (`cyan-400`, `cyan-500`)
- **Text**: `text-white`, `text-slate-400`
- **Success**: Emerald
- **Error**: Red

### Typography

- **Headings**: Uppercase, font-black (font-weight: 900)
- **Labels**: Uppercase, font-bold, text-xs
- **Body**: Regular weight, readable contrast

### Interactive Elements

- Hover states with `border-cyan-500/60` or `bg-slate-800`
- Focus rings with `focus:ring-cyan-400/20`
- Buttons with gradient: `from-cyan-500 to-cyan-400`
- Shadows: `shadow-cyan-500/50`

## Development Workflow

### Adding a Feature

1. Define types in `types/index.ts`
2. Add logic to `lib/games.ts` if calculation-related
3. Create/update components in `components/`
4. Integrate in `app/page.tsx`
5. Test with `npm run dev`
6. Build: `npm run build`

### Adding a New Game

1. Add to `GameType` union in `types/index.ts`
2. Create config in `GAME_CONFIGS` in `lib/games.ts`
3. Update game selector buttons in `app/page.tsx`
4. Update dropdown options in `ResultForm.tsx`

### Modifying Point Systems

**File:** `lib/games.ts`

```typescript
'NewGame': {
  id: 'NewGame',
  name: 'Display Name',
  maxTeams: 32,
  placementPoints: {
    1: 15,
    2: 12,
    // ... more placements
  },
  killPoints: 1,
  maxKillsAwarded: 32,
}
```

## Data Flow

```
ResultForm (User Input)
         ↓
   validate data (lib/games.ts)
         ↓
   create MatchEntry
         ↓
   onSubmit → handleAddResult (app/page.tsx)
         ↓
   update teams Map
       ↙        ↖
    localStorage  StandingsTable display
```

## State Management

- **Local State**: Form inputs in `ResultForm`
- **Lifted State**: Teams Map and matches array in `app/page.tsx`
- **Persistence**: LocalStorage (auto-sync)
- **No external library**: Using React hooks only

## Testing Checklist

- [ ] Form validates placement within game limits
- [ ] Kills cannot be negative
- [ ] Team names are required
- [ ] Points calculate correctly per game rules
- [ ] Standings sort by total points
- [ ] Data persists on reload
- [ ] Responsive on mobile/tablet/desktop
- [ ] All games switch correctly

## Styling Notes

- **No hardcoded colors**: Use Tailwind config utilities
- **Responsive classes**: sm:, md:, lg: prefixes
- **Dark mode**: Built-in via `bg-black` and slate colors
- **Icons**: Lucide React from `lucide-react`
- **No global CSS modifications**: Use Tailwind utilities

## Performance Considerations

- Teams Map for O(1) lookups
- LocalStorage for persistence (client-side only)
- Memoization opportunities for large match histories
- No API calls in current version

## Browser Support

- Modern browsers (ES2020+)
- LocalStorage API required
- Tailwind CSS 4+

## Common Tasks

### Clear Local Data
```typescript
localStorage.removeItem('esports_teams');
localStorage.removeItem('esports_matches');
```

### Debug Point Calculation
```typescript
import { calculateMatchPoints } from '@/lib/games';
const points = calculateMatchPoints(1, 10, 'BGMI');
console.log(points); // Should be 25 (15 placement + 10 kills)
```

### Add Console Logging
Wrap with `'use client'` directive and use `console` in browser DevTools

## Deployment

- **Host**: Vercel (recommended) or any Node.js host
- **Build**: `npm run build`
- **Start**: `npm start`
- **Env vars**: None required for baseline

## GitHub Readiness

- ✅ TypeScript configured
- ✅ ESLint configured
- ✅ README with features and setup
- ✅ Professional folder structure
- ✅ Type-safe codebase
- ✅ Responsive design
- ✅ No API keys needed initially

---

**Last Updated**: March 2026
**Version**: 1.0
**Maintained by**: Development Team
