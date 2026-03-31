# Contributing to OCN ESP CALC

Thanks for contributing to OCN ESP CALC.

## Development Setup

1. Install dependencies:

```bash
npm install
```

2. Start development server:

```bash
npm run dev
```

3. Run lint before opening a PR:

```bash
npm run lint
```

## How to Add a New Game Template

1. Add the game ID to the `GameType` union in `types/index.ts`.
2. Add the game config in `lib/games.ts` inside `GAME_CONFIGS`.
3. If needed, add optional custom config typing in `types/index.ts`.
4. Add the game option to selector buttons in `app/page.tsx`.
5. Update form behavior in `components/ResultForm.tsx` if game-specific fields are required.
6. Verify standings output in `components/StandingsTable.tsx`.

## Template Rules

- Use stable IDs and display names.
- Keep scoring logic in `lib/` and UI logic in `components/`.
- For placement-based games, define `placementMap` and `killPoint`.
- For result-based games, define `resultPoints` and set `scoreType` correctly.

## Pull Request Checklist

- Confirm no TypeScript errors.
- Confirm no ESLint errors.
- Add or update docs for user-facing behavior changes.
- Keep commits focused and descriptive.
