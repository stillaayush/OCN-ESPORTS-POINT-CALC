# OCN ESP CALC - Ultimate Esports Engine

OCN ESP CALC is a professional, production-ready esports tournament calculator built with Next.js 15, TypeScript, and Tailwind CSS. Calculate tournament standings for BGMI, Valorant, Free Fire, and CODM with a dynamic rules engine.

## 🎮 Features

- **Multi-Game Support**: Built-in configurations for BGMI (15pt system), Valorant, and Free Fire
- **Dynamic Rules Engine**: Flexible point calculation system based on placement and kills
- **Real-Time Standings**: Responsive leaderboard with rank badges and performance metrics
- **Data Persistence**: LocalStorage integration for offline data retention
- **Responsive Design**: Mobile-first design with professional, gamer-centric UI
- **Decoupled Architecture**: Calculation logic separated from UI components in `/lib`
- **TypeScript**: Full type safety with comprehensive interfaces

## 🏗️ Project Structure

```
esptcalc-app/
├── app/
│   ├── page.tsx              # Main dashboard component
│   ├── layout.tsx            # Root layout with metadata
│   └── globals.css           # Global styles
├── components/
│   ├── ResultForm.tsx        # Match result submission form
│   └── StandingsTable.tsx    # Tournament standings display
├── lib/
│   └── games.ts              # Game configs & point calculation
├── types/
│   └── index.ts              # TypeScript interfaces
├── public/                   # Static assets
├── package.json              # Dependencies
└── tsconfig.json             # TypeScript config
```

## 🔧 Tech Stack

- **Next.js 15** (App Router)
- **TypeScript** - Full type safety
- **Tailwind CSS** - Utility-first styling
- **Lucide React** - Icon library
- **React Hooks** - State management

## 📦 Getting Started

```bash
# Clone or navigate to the OCN ESP CALC project
cd esptcalc-app

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to launch OCN ESP CALC.

## 🚀 Usage

### Adding Match Results

1. **Select Game**: Choose from BGMI, Valorant, or Free Fire
2. **Enter Team Name**: Input the team's name
3. **Set Placement**: Enter the team's placement (1-32 based on game)
4. **Enter Kills**: Input the number of kills earned
5. **Submit**: Click "Submit Result" to update standings

### Viewing Standings

The right panel displays real-time tournament standings with:
- **Rank**: Numeric ranking with medal emojis (🥇 🥈 🥉)
- **Team Name**: Participating team
- **Kills**: Total kills across all matches
- **Placement Points**: Points earned from placements
- **Total Points**: Combined score
- **Match Count**: Number of matches played

## ⚙️ Game Configurations

Each game has a custom point system:

### BGMI (15pt System)
- **Placement Points**: 15 (1st) → 1 (10th)
- **Kill Points**: 1 per kill (max 32)
- **Max Teams**: 32

### Valorant
- **Placement Points**: 100 (1st) → 10 (8th)
- **Kill Points**: 5 per kill (max 200)
- **Max Teams**: 16

### Free Fire
- **Placement Points**: 10 (1st) → 1 (8th)
- **Kill Points**: 2 per kill (max 50)
- **Max Teams**: 50

## 🎨 Design Highlights

### Color Scheme
- **Primary**: Deep Slate/Black Background
- **Accent**: Neon Cyan (#06B6D4)
- **Typography**: Uppercase, heavy font weights (black/bold)
- **Effects**: Subtle gradients, CTAs with cyan shadows

### Professional UI Elements
- Gradient backgrounds with blur effects
- Responsive grid layouts
- Dark theme optimized for esports
- Accessible form inputs with validation
- Hover and active states for interactions

## 💾 Data Management

All data is stored in browser LocalStorage:
- `esports_teams`: Team data with aggregated statistics
- `esports_matches`: Individual match entries

Data persists across browser sessions and is automatically loaded on page reload.

## 📝 Extending the Project

### Adding a New Game

1. Update `types/index.ts` with new `GameType`
2. Add configuration to `lib/games.ts` in `GAME_CONFIGS`
3. Update game selector buttons in `app/page.tsx`

```typescript
// Example: Adding CS2
'CS2': {
  id: 'CS2',
  name: 'Counter-Strike 2',
  maxTeams: 32,
  placementPoints: { /* ... */ },
  killPoints: 10,
  maxKillsAwarded: 100,
}
```

### Custom Point Systems

Edit `lib/games.ts` to modify:
- Placement point values
- Kill point multipliers
- Max kills awarded
- Maximum team count

## 📱 Responsive Breakpoints

- **Mobile**: Single column layout
- **Tablet**: Two column with form priority
- **Desktop**: Three column with form sidebar

## 🔍 Code Quality

- TypeScript for type safety
- ESLint configured for code standards
- Decoupled business logic from UI
- Reusable components with props
- Clean separation of concerns

## 🚀 Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Build for Production

```bash
npm run build
npm start
```

## 🎯 Quick Start

1. Run `npm run dev`
2. Add your first match result
3. Watch the standings update in real-time
4. Switch between games using top tabs
5. Data persists automatically

---

**OCN ESP CALC** - Your ultimate esports engine. Built for competitive gaming.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
