# CLAUDE.md

Tic-tac-toe kata, written as a TypeScript library. All code lives in `app/`. Run commands from `app/`.

## Tech stack

- TypeScript 5.9: `strict` and `noUncheckedIndexedAccess`, compiled to CommonJS for ES2020
- Jest 30 + ts-jest. Tests sit next to the code they test as `src/*.test.ts`
- ESLint 10 + typescript-eslint, type-checked config (`eqeqeq`, `no-var`, warnings for `!` and `any`)
- Node 22. No runtime dependencies

## Commands

- `npm run build`: `tsc -p tsconfig.build.json` builds to `dist/` (test files excluded)
- `npm run lint`: must report 0 errors and 0 warnings
- `npm test`: must pass

Run all three before every commit.

## Architecture rules

1. **One job per file.**
   - `types.ts`: domain types and runtime guards
   - `Board.ts`: cell storage
   - `lines.ts`: win detection
   - `Game.ts`: turn rules and status
   - `index.ts`: the only public entry point

   Put new logic in the file that owns that concern. `Game` uses `Board` and `findWinner`, never the board's internals.
2. **Model the domain in types, and check at the boundary.** Use string-literal unions (`Player`, `Coord`, `Cell`, `GameStatus`). Do not use `enum`, `' '`-style placeholder values, or `as`/`!` outside tests. Public methods still validate their input at runtime with `isPlayer`/`isCoord`, because plain JS callers can pass anything.
3. **Hide state and fail with domain errors.** Keep internal state in `#private` fields, not TypeScript `private`. Invalid moves throw `Error` with one of the fixed messages below. Write the failing test before the code.

## Do not change

1. **The public API and its error messages.**
   - `index.ts` exports exactly `Game` and the types `Player`, `Coord`, `Cell` and `GameStatus`.
   - `Game` has exactly `play(player, x, y)`, `winner(): Player | null` and `status(): GameStatus`.
   - Coordinates are `(x, y)` with x = row.
   - The error messages stay word for word: `"Invalid first player"`, `"Invalid next player"`, `"Invalid position"`, `"Invalid player"`, `"Game is over"`.
2. **The tests and the tooling config.**
   - Never delete, weaken or skip existing tests to make a change pass. Message assertions and the `@ts-expect-error` compile-time check stay.
   - Never loosen `tsconfig.json` or `eslint.config.mjs` to silence an error. Fix the code instead.
