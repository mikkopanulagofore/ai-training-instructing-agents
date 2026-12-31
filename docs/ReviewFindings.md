# Review Findings: `app/`

Review based on the `typescript-review` skill (*Effective TypeScript* guidelines).
Scope: `app/src/Game.ts`, plus `app/tsconfig.json` and `app/package.json` where they affect the build.

## Summary

`Game.ts` compiles under `strict`, but its types say much less than the domain does. Players, board cells and the winner are all plain `string` with `' '` meaning "none", and coordinates are any `number`. Non-null assertions hide the fact that an off-board coordinate crashes with a `TypeError`. There is also a real logic bug: `Winner()` only checks rows, so a player who completes a column or a diagonal never wins. The most important change is to model the domain precisely: `Player = 'X' | 'O'`, `Cell = Player | null`, `Coord = 0 | 1 | 2`, and a `Winner(): Player | null` that checks all eight lines in one data-driven loop.

## Findings

| # | Severity | Location | Guideline | Problem | Fix |
|---|----------|----------|-----------|---------|-----|
| 1 | High | app/src/Game.ts:27-67 | General quality (logic bug) | `Winner()` checks only the three rows. Columns and both diagonals are ignored, so X at (0,0),(1,0),(2,0) is never declared the winner | Check all 8 winning lines, for example with a `const LINES: readonly (readonly [Coord, Coord])[][]` table and one loop |
| 2 | High | app/src/Game.ts:94, 101 | Don't hide `undefined` with non-null assertions | `find(...)!` claims a tile always exists. `Play('X', 5, 5)` crashes with `TypeError: Cannot read properties of undefined` (line 18 on a later move, line 101 on the first move) instead of a domain error | Narrow the coordinate type (`Coord = 0 \| 1 \| 2`) and/or validate at the perimeter and throw `Error("Invalid position")`. Use an indexed 3×3 array instead of `find` |
| 3 | High | app/src/Game.ts:29-62 | Don't hide `undefined` with non-null assertions | `TileAt` already returns `Tile` (non-nullable), so the 30+ extra `!` are no-ops that add noise and train readers to ignore `!`. They are also flagged by the configured `no-non-null-assertion` lint rule (not verified: tools not run) | Remove them. Fix nullability once, inside `Board` |
| 4 | High | app/src/Game.ts:5, 9, 14 | Prefer more precise alternatives to string types | `symbol: string` accepts any string. `Play('Z', 0, 0)` is a valid first move, and any non-`'O'` symbol passes the first-player check | `type Player = 'X' \| 'O'`, `Play(player: Player, x: Coord, y: Coord)` |
| 5 | High | app/src/Game.ts:5-25 | General quality (logic bug) | Moves are still accepted after someone has won, and a full board (draw) is not represented. `Winner()` returns `' '` for both "in progress" and "draw" | Track a game status (see suggested model). Reject `Play` once the game is over |
| 6 | High | app/src/Game.ts:7, 9, 14, 18, 29-62, 94, 101 | General quality (`==` vs `===`) | Loose equality everywhere. `eslint.config.mjs` sets `eqeqeq: ['error', 'always']`, so `npm run lint` fails (not verified: tools not run) | Use `===` / `!==` |
| 7 | Medium | app/src/Game.ts:2, 7, 18, 66, 74, 87 | Prefer types that always represent valid states | `' '` is a sentinel for "no last player", "empty cell" and "no winner". Nothing stops a real player from being `' '`, and callers must know the magic value | `lastPlayer: Player \| null`, `Cell = Player \| null`, `Winner(): Player \| null` |
| 8 | Medium | app/src/Game.ts:27 | Be liberal in what you accept, strict in what you produce | The return type `string` is wider than the domain. Callers cannot tell from the type that only `'X'`, `'O'` or "none" can come back | Return `Player \| null` (or a `GameStatus` tagged union) |
| 9 | Medium | app/src/Game.ts:93-95 | Use `readonly` to avoid errors associated with mutation | `TileAt` returns the live, mutable `Tile` from the internal array. Any caller can write `tile.Symbol = 'X'` and bypass the rules in `Play` | Return `Readonly<Tile>` or just the cell value. Mark `Tile.X`/`Tile.Y` `readonly` |
| 10 | Medium | app/src/Game.ts:3, 79 | Use `readonly` to avoid errors associated with mutation | `_board` and `_plays` are never reassigned | Declare them `private readonly` |
| 11 | Medium | app/src/Game.ts:5, 93, 97 | Prefer more precise alternatives to string types | `x: number, y: number` allow `-1`, `3` and `1.5`. This is what makes finding #2 possible | `type Coord = 0 \| 1 \| 2` |
| 12 | Medium | app/package.json:5-6, 11; app/tsconfig.json:10 | Know which TypeScript options you're using | `outDir` is `./dist`, but `main`/`types` point to `./build/index.*` (which also does not exist, since there is no `index.ts`), and `clean` removes `build`. The published entry points resolve to nothing | Pick one directory (for example `dist`), point `main`/`types` at `dist/Game.js`/`dist/Game.d.ts` (or add `src/index.ts`), and fix `clean` |
| 13 | Medium | app/tsconfig.json:3-12 | Know which TypeScript options you're using | `noUncheckedIndexedAccess` is off. Once the board moves to indexed arrays (the fix for #2), indexing will be typed as always defined. `noImplicitAny` is redundant because `strict` implies it | Add `"noUncheckedIndexedAccess": true` and remove `noImplicitAny`. Consider a newer `target` (es2020+) |
| 14 | Medium | app/src/Game.ts:27-67 | General quality (duplication) | Three nearly identical 12-line blocks with 9 `TileAt` calls each. Adding columns and diagonals (#1) this way would mean 8 copies | Use a data-driven loop over a `LINES` table |
| 15 | Low | app/src/Game.ts:8, 40, 53, 57 | Don't repeat type information in documentation | The comments contradict the code: "if player is X" sits above a check for `'O'`, "first row" labels rows 1 and 2, and "middle row" labels row 2 (the bottom row). The other comments restate the code | Delete them. Name helpers instead (`isFirstMove`, `isOccupied`) |
| 16 | Low | app/src/Game.ts:99 | General quality (dead code) | `const tile` in `AddTileAt` is never used. It is flagged by `no-unused-vars` (not verified: tools not run) | Remove it |
| 17 | Low | app/src/Game.ts:2, 3, 94, 101 | Avoid cluttering code with inferable types | `: string = ' '`, `: Board = new Board()` and `(t: Tile) =>` repeat types that inference already gets right | Drop these annotations (keep the `Tile` annotation on object literals at line 87) |
| 18 | Low | app/src/Game.ts:74 | Name types using the language of your problem domain | The property `Symbol` shadows the global `Symbol`, and "symbol" is a vague word for a player's mark | Rename to `player` or `mark` |
| 19 | Low | app/src/Game.ts:2-3, 5, 27, 72-74, 79, 93, 97 | General quality (naming conventions) | PascalCase methods/properties (`Play`, `Winner`, `TileAt`, `X`, `Symbol`) and a `_` prefix on members that are already `private` follow C# style, not TS/JS style | camelCase members (`play`, `winner`, `tileAt`). Drop the `_` prefix, or use `#private` fields. This changes the public API, so the tests must be updated too |
| 20 | Low | app/package.json:13-16, 21 | General quality (dependencies) | `ts-node` (8.7.0) and `tslib` (1.7.1) are runtime `dependencies`, but neither is used at runtime (`importHelpers` is off). Both are years older than TS 5.9. `@types/node` 7.10.9 targets Node 7 | Remove `tslib` (or enable `importHelpers` and upgrade it). Move or remove `ts-node`. Bump `@types/node` to the Node version you run |

## Suggested type model

```ts
export type Player = 'X' | 'O';
export type Coord = 0 | 1 | 2;
export type Cell = Player | null;

export type GameStatus =
  | { readonly kind: 'in-progress'; readonly nextPlayer: Player }
  | { readonly kind: 'won'; readonly winner: Player }
  | { readonly kind: 'draw' };

type Position = readonly [x: Coord, y: Coord];
type Line = readonly [Position, Position, Position];

declare const LINES: readonly Line[]; // 3 rows + 3 columns + 2 diagonals

class Board {
  cellAt(x: Coord, y: Coord): Cell;
  place(player: Player, x: Coord, y: Coord): void; // throws if occupied
  isFull(): boolean;
}

export class Game {
  play(player: Player, x: Coord, y: Coord): void; // throws on wrong turn, occupied cell, or game over
  winner(): Player | null;
  status(): GameStatus;
}
```

When code switches on `GameStatus['kind']`, end it with a `default: assertNever(status)` branch (*Use exhaustiveness checking with `never`*).

## Verification

- **Tools not run.** `app/node_modules` is missing, and the skill says not to install dependencies. `npx tsc --noEmit`, `npm run lint` and `npm test` were not run. Lint and compiler claims above are marked "(not verified: tools not run)" and come from comparing the code with `tsconfig.json` and `eslint.config.mjs` by hand.
- Hand check: the code should compile under `strict` (the `!` assertions make the `find` results non-nullable). `npm run lint` should **fail** on `eqeqeq` (error level) and report warnings for `no-non-null-assertion` and `no-unused-vars`.

**Out of scope** (found in `app/src/Game.test.ts`):
- `Game.test.ts:38, 51, 63, 76, 88, 101`: `var winner` breaks the configured `no-var: error` rule, so lint fails on the tests too. Use `const`.
- There are no tests for column or diagonal wins, draws, moves after a win, out-of-range coordinates, or invalid symbols. This is why bug #1 was never caught.
- The tests assert only `.toThrow()` with no message, so they cannot tell "Invalid position" from an accidental `TypeError`.
