# Tic-Tac-Toe Improvement Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix every finding in `docs/ReviewFindings.md`. When the work is done, the game detects all wins, draws and game-over, rejects invalid input with domain errors, and models the domain precisely enough that most invalid states don't compile.

**Architecture:** Split `app/src/Game.ts` into three files: domain types (`types.ts`), a 3×3 `Board` that stores `Cell` values in an indexed array (`Board.ts`), and the `Game` rules (`Game.ts`). A public entry point `index.ts` re-exports `Game` and the types. Runtime guards at the API boundary back up the compile-time types for callers that pass plain JS values.

**Tech Stack:** TypeScript 5.9 (`strict`), Jest 30 + ts-jest, typescript-eslint (type-checked config), npm.

**Spec:** `docs/ReviewFindings.md` (findings #1–#20 are referenced as F1–F20 below).

## Global Constraints

- All work happens in `app/`. Run commands from `app/`.
- Keep the existing error messages exactly as they are: `"Invalid first player"`, `"Invalid next player"`, `"Invalid position"`. New messages: `"Invalid player"` and `"Game is over"`.
- No new runtime dependencies.
- Use string-literal unions, not `enum` (F4, F7).
- Use no `as` assertions and no `!` non-null assertions in `src/` outside tests (F2, F3).
- After every task, `npm run build`, `npm run lint` (0 errors, 0 warnings) and `npm test` must all pass. Commit once per task.

## Review Focus

1. **Off-board coordinates from a plain JS caller** (`play('X', 3, 0)`, `-1`, `1.5`, `NaN`) must throw `"Invalid position"`, not a `TypeError`. Owned by Task 3, test `place rejects off-board coordinates`.
2. **A non-player symbol at runtime** (`play('Z', 0, 0)`, `play(' ', 0, 0)`) must throw `"Invalid player"`. Owned by Task 5, test `rejects a symbol that is not X or O`.
3. **A move after the game is won** must throw `"Game is over"`, even if empty cells remain. Owned by Task 6, test `rejects moves after a win`.
4. **A win on the ninth move** must count as `won`, not `draw`. Owned by Task 6, test `a win that fills the board is a win, not a draw`.
5. **Outside code mutating the board** must be impossible. `cellAt` returns a primitive `Cell`, and the board's internal array is never exposed. Owned by Task 3, test `cellAt returns a value, not a live reference`.

---

## File Structure

| File | Responsibility |
|---|---|
| `app/src/types.ts` (create) | `Player`, `Coord`, `Cell`, `GameStatus`, and the runtime guards `isPlayer` and `isCoord` |
| `app/src/Board.ts` (create) | 3×3 cell storage: `cellAt`, `place`, `isFull` |
| `app/src/lines.ts` (create) | The `LINES` table (3 rows + 3 columns + 2 diagonals) and `findWinner(board)` |
| `app/src/Game.ts` (modify) | Turn order, move validation, `winner()`, `status()` |
| `app/src/index.ts` (create) | Public entry point: exports `Game` and the types |
| `app/src/Board.test.ts` (create) | Board unit tests |
| `app/src/lines.test.ts` (create) | Win-detection tests |
| `app/src/Game.test.ts` (modify) | Game rule tests |
| `app/tsconfig.json`, `app/tsconfig.build.json` (create), `app/package.json` | Build config |

---

### Task 1: Get to a green baseline (tooling + hygiene)

Covers F3, F6, F12, F13, F15, F16, F20, and the out-of-scope `var` finding in the tests. Behaviour does not change.

**Files:**
- Modify: `app/package.json`, `app/tsconfig.json`, `app/src/Game.ts`, `app/src/Game.test.ts`
- Create: `app/tsconfig.build.json`, `app/src/index.ts`

**Interfaces:**
- Produces: `app/src/index.ts` with `export { Game } from './Game';`. Build output goes to `app/dist/`.

- [ ] **Step 1: Install and record the starting state.** Run `npm ci`, then `npm run lint`. Expected: `eqeqeq` errors in `Game.ts` and `no-var` errors in `Game.test.ts` (this confirms the review's unverified claims). Run `npm test`. Expected: 10 tests pass.
- [ ] **Step 2: Fix the config.**
  - `tsconfig.json`: remove `noImplicitAny`, add `"noUncheckedIndexedAccess": true`, set `"target": "es2020"`.
  - Create `tsconfig.build.json` that `extends` `./tsconfig.json` and adds `"exclude": ["node_modules", "dist", "src/**/*.test.ts"]`. Lint and Jest keep using the full `tsconfig.json`, so they still see the test files.
  - `package.json`: set `"main": "./dist/index.js"`, `"types": "./dist/index.d.ts"`, `"build": "tsc -p tsconfig.build.json"`, `"clean": "rm -rf dist"`. Remove the `tslib` and `ts-node` dependencies (both unused). Change `@types/node` to `^22` in devDependencies.
- [ ] **Step 3: Clean up the code.** In `Game.ts`, replace every `==`/`!=` with `===`/`!==`. Delete the redundant `!` on lines 29–62 (`TileAt` already returns `Tile`), the unused `const tile` (line 99) and all comments in `Play`/`Winner`. In `Game.test.ts`, change `var winner` to `const winner`. Create `src/index.ts`.
- [ ] **Step 4: Verify.** Run `npm ci && npm run build && npm run lint && npm test`. Expected: `dist/index.js` and `dist/index.d.ts` exist, `dist/` contains no `*.test.*` files, lint reports only `no-non-null-assertion` warnings at `Game.ts` `TileAt`/`AddTileAt` (Task 3 removes them), and 10 tests pass.
- [ ] **Step 5: Commit.** `git commit -m "chore: fix build output paths, deps and lint errors"`

---

### Task 2: Rename the public API to idiomatic TypeScript names

Covers F19 and part of F10. This changes the public API: `Play` becomes `play` and `Winner` becomes `winner`.

**Files:**
- Modify: `app/src/Game.ts`, `app/src/Game.test.ts`

**Interfaces:**
- Produces: `Game.play(symbol: string, x: number, y: number): void` and `Game.winner(): string`. Types are narrowed in Tasks 4–5.

- [ ] **Step 1: Update the tests first.** In `Game.test.ts`, replace `game.Play(` with `game.play(` and `game.Winner()` with `game.winner()`.
- [ ] **Step 2: Check that the tests fail.** Run `npm test`. Expected: TS errors such as `Property 'play' does not exist on type 'Game'`.
- [ ] **Step 3: Rename in `Game.ts`.**
  - Rename `Play`→`play`, `Winner`→`winner`, `TileAt`→`tileAt`, `AddTileAt`→`addTileAt`.
  - Rename `Tile` fields `X`/`Y`/`Symbol` to `x`/`y`/`player` (F18).
  - Rename private fields `_lastSymbol`→`lastPlayer`, `_board`→`board` (marked `readonly`), `_plays`→`cells` (marked `readonly`).
  - Drop the inferable annotations on initialised fields and callback params (F17).
- [ ] **Step 4: Verify.** Run `npm run lint && npm test`. Expected: 10 tests pass.
- [ ] **Step 5: Commit.** `git commit -m "refactor: use camelCase API and readonly fields"`

---

### Task 3: Domain types and a typed Board

Covers F2, F7 (cells), F9, F10 and F11.

**Files:**
- Create: `app/src/types.ts`, `app/src/Board.ts`, `app/src/Board.test.ts`
- Modify: `app/src/Game.ts` (delete the inline `Tile` and `Board`, import the new `Board`)

**Interfaces:**
- Produces, in `types.ts`:
  - `type Player = 'X' | 'O'`
  - `type Coord = 0 | 1 | 2`
  - `type Cell = Player | null`
  - `function isPlayer(value: unknown): value is Player`
  - `function isCoord(value: unknown): value is Coord`
- Produces, in `Board.ts`, `export class Board`:
  - `cellAt(x: Coord, y: Coord): Cell`
  - `place(player: Player, x: Coord, y: Coord): void`. Throws `Error("Invalid position")` if the cell is occupied or `isCoord` fails for `x` or `y`.
  - `isFull(): boolean`

- [ ] **Step 1: Write the failing tests** in `Board.test.ts`:
  - `a new board is empty`: `cellAt(x, y)` is `null` for all 9 cells, and `isFull()` is `false`.
  - `place stores the player`: `place('X', 1, 2)` → `cellAt(1, 2)` is `'X'`, and `cellAt(2, 1)` is `null`.
  - `place rejects an occupied cell`: after `place('X', 0, 0)`, `place('O', 0, 0)` throws `"Invalid position"`.
  - `place rejects off-board coordinates`: for each of `3`, `-1`, `1.5` and `NaN` used as `x` (and as `y`), `place('X', v as never, 0)` throws `"Invalid position"`. Casting with `as never` is allowed in tests only, to simulate a JS caller.
  - `isFull is true after 9 placements`.
  - `cellAt returns a value, not a live reference`: after `place('X', 0, 0)`, `cellAt(0, 0)` is the string `'X'` (a primitive, so callers cannot mutate the board through it), and `Object.keys(board)` exposes no public array.
  - `isPlayer` and `isCoord`: true for `'X'`, `'O'`, `0`, `1`, `2`. False for `' '`, `'x'`, `3`, `'1'`, `undefined`.
- [ ] **Step 2: Run** `npx jest src/Board.test.ts`. Expected: FAIL, `Cannot find module './Board'`.
- [ ] **Step 3: Implement `types.ts` and `Board.ts`.** Store the cells in `private readonly cells: Cell[][]` (3×3, filled with `null`). With `noUncheckedIndexedAccess` on, reads come back as `Cell | undefined`. Handle this once, in a private `row(x)` helper that throws `"Invalid position"`. Do not use `!`.
- [ ] **Step 4: Point `Game.ts` at the new `Board`.**
  - `play` checks `board.cellAt(x, y) !== null` and calls `board.place`.
  - `winner()` keeps its current row-only logic for now, reading cells with `cellAt` and returning `cell ?? ' '`. Task 4 replaces it.
  - Narrow the parameters with temporary guards until Task 5: `play(symbol: string, x: number, y: number)` throws `"Invalid player"` unless `isPlayer(symbol)`, and throws `"Invalid position"` unless `isCoord(x) && isCoord(y)`.
- [ ] **Step 5: Verify.** Run `npm run lint && npm test`. Expected: all Board tests and the 10 Game tests pass, with 0 lint warnings (no `!` left).
- [ ] **Step 6: Commit.** `git commit -m "refactor: typed Board with Cell = Player | null"`

---

### Task 4: Detect all eight winning lines

Covers F1, F8 and F14.

**Files:**
- Create: `app/src/lines.ts`, `app/src/lines.test.ts`
- Modify: `app/src/Game.ts`, `app/src/Game.test.ts`

**Interfaces:**
- Consumes: `Board.cellAt` and `Board.place` (from Task 3), plus `Player` and `Coord`.
- Produces:
  - `type Position = readonly [x: Coord, y: Coord]`
  - `type Line = readonly [Position, Position, Position]`
  - `const LINES: readonly Line[]` (exactly 8 entries)
  - `function findWinner(board: Board): Player | null`
  - `Game.winner(): Player | null`

- [ ] **Step 1: Write the failing tests** in `lines.test.ts`:
  - `LINES has 8 unique lines`.
  - `findWinner` returns the player for each of the 8 lines: an `it.each` over `LINES` that places `'X'` on the line's three positions and expects `'X'`.
  - `findWinner returns null` for an empty board, for two-in-a-line, and for a full board with no line (`X O X / X O O / O X X`).
- [ ] **Step 2: Add the Game-level regressions** to `Game.test.ts`:
  - `declares X winner on the left column`: `play('X',0,0)`, `('O',0,1)`, `('X',1,0)`, `('O',1,1)`, `('X',2,0)` → `winner()` is `'X'`.
  - `declares O winner on the anti-diagonal`: `('X',0,0)`, `('O',0,2)`, `('X',1,0)`, `('O',1,1)`, `('X',2,2)`, `('O',2,0)` → `'O'`.
  - `no winner yet returns null`: after `play('X',0,0)`, `winner()` is `null`.
- [ ] **Step 3: Run** `npm test`. Expected: the new tests FAIL. `lines` is missing, the column/diagonal cases return `' '`, and the null case returns `' '`.
- [ ] **Step 4: Implement** `lines.ts`. Rewrite `Game.winner()` as `return findWinner(this.board);` and delete the row-by-row blocks.
- [ ] **Step 5: Verify.** Run `npm run lint && npm test`. Expected: everything passes. The original 6 winner tests still pass, because `toBe('X')` doesn't depend on the old `' '` sentinel.
- [ ] **Step 6: Commit.** `git commit -m "fix: detect column and diagonal wins"`

---

### Task 5: A typed `play()` with no sentinel

Covers F4 and F7 (last player).

**Files:**
- Modify: `app/src/Game.ts`, `app/src/Game.test.ts`

**Interfaces:**
- Consumes: `Player`, `Coord`, `isPlayer`, `isCoord` and `Board`.
- Produces: `Game.play(player: Player, x: Coord, y: Coord): void`. The private state is `lastPlayer: Player | null`, starting at `null`.

- [ ] **Step 1: Write the failing tests:**
  - `rejects a symbol that is not X or O`: `play('Z' as never, 0, 0)` and `play(' ' as never, 0, 0)` throw `"Invalid player"`.
  - `rejects off-board coordinates`: `play('X', 3 as never, 0)` throws `"Invalid position"`.
  - Tighten the existing throw tests to assert messages: `toThrow('Invalid first player')`, `toThrow('Invalid next player')`, `toThrow('Invalid position')`.
  - A compile-time check: `// @ts-expect-error` above `game.play('Z', 0, 0)` inside an `expect(() => ...).toThrow()`.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL with `Unused '@ts-expect-error' directive`, because `string` still accepts `'Z'`. The runtime tests already pass thanks to the temporary guards from Task 3.
- [ ] **Step 3: Implement.** Validate in this order: `isPlayer` → `"Invalid player"`, then `isCoord(x) && isCoord(y)` → `"Invalid position"`, then first move (`lastPlayer === null`) and `player !== 'X'` → `"Invalid first player"`, then `player === lastPlayer` → `"Invalid next player"`, and finally `board.place` (occupied → `"Invalid position"`). Keep the runtime guards (they protect JS callers), but change the parameter types to `Player`/`Coord`.
- [ ] **Step 4: Verify.** Run `npm run lint && npm test`. Expected: everything passes.
- [ ] **Step 5: Commit.** `git commit -m "feat: type play() with Player and Coord"`

---

### Task 6: Game status, game-over and draws

Covers F5.

**Files:**
- Modify: `app/src/types.ts`, `app/src/Game.ts`, `app/src/Game.test.ts`, `app/src/index.ts`

**Interfaces:**
- Consumes: `findWinner` (Task 4) and `Board.isFull` (Task 3).
- Produces:
  - `type GameStatus = { readonly kind: 'in-progress'; readonly nextPlayer: Player } | { readonly kind: 'won'; readonly winner: Player } | { readonly kind: 'draw' }`
  - `Game.status(): GameStatus`
  - `index.ts` exports `Game` and `type { Player, Coord, Cell, GameStatus }`.

- [ ] **Step 1: Write the failing tests:**
  - `a new game is in progress with X to move`: `status()` equals `{ kind: 'in-progress', nextPlayer: 'X' }`. After `play('X',0,0)`, `nextPlayer` is `'O'`.
  - `reports a win`: after the top-row X win sequence, `status()` equals `{ kind: 'won', winner: 'X' }`.
  - `rejects moves after a win`: after that sequence, `play('O', 2, 2)` throws `"Game is over"`.
  - `reports a draw`: play X(0,0) O(0,1) X(0,2) O(1,1) X(1,0) O(2,0) X(1,2) O(2,2) X(2,1) → `{ kind: 'draw' }`. A further `play` throws `"Game is over"`.
  - `a win that fills the board is a win, not a draw`: play X(0,0) O(0,1) X(0,2) O(1,0) X(1,1) O(2,2) X(1,2) O(2,1) X(2,0) (X wins on the anti-diagonal with the ninth move) → `{ kind: 'won', winner: 'X' }`.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL, `status is not a function`.
- [ ] **Step 3: Implement** `status()`. Check for a winner first, then `isFull()` → draw, otherwise in progress with `nextPlayer = lastPlayer === 'X' ? 'O' : 'X'`. Make the "Game is over" check the first thing in `play` (it runs before player validation).
- [ ] **Step 4: Verify.** Run `npm run build && npm run lint && npm test`. Expected: everything passes, and `dist/index.d.ts` declares `GameStatus`.
- [ ] **Step 5: Commit.** `git commit -m "feat: add game status with game-over and draw"`

---

## Finding → Task map

| Finding | Task | Finding | Task |
|---|---|---|---|
| F1 | 4 | F11 | 3 |
| F2 | 3 | F12 | 1 |
| F3 | 1 | F13 | 1 |
| F4 | 5 | F14 | 4 |
| F5 | 6 | F15 | 1 |
| F6 | 1 | F16 | 1 |
| F7 | 3, 5 | F17 | 2 |
| F8 | 4 | F18 | 2 |
| F9 | 3 | F19 | 2 |
| F10 | 2, 3 | F20 | 1 |

The out-of-scope test findings are covered as follows: `var` in Task 1, the missing tests in Tasks 3–6, and the message-less `toThrow` in Task 5.
