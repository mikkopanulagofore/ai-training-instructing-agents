import type { Board } from './Board';
import type { Coord, Player } from './types';

export type Position = readonly [x: Coord, y: Coord];
export type Line = readonly [Position, Position, Position];

export const LINES: readonly Line[] = [
    [[0, 0], [0, 1], [0, 2]],
    [[1, 0], [1, 1], [1, 2]],
    [[2, 0], [2, 1], [2, 2]],
    [[0, 0], [1, 0], [2, 0]],
    [[0, 1], [1, 1], [2, 1]],
    [[0, 2], [1, 2], [2, 2]],
    [[0, 0], [1, 1], [2, 2]],
    [[0, 2], [1, 1], [2, 0]],
];

export function findWinner(board: Board): Player | null {
    for (const [a, b, c] of LINES) {
        const first = board.cellAt(...a);
        if (first !== null && first === board.cellAt(...b) && first === board.cellAt(...c)) {
            return first;
        }
    }
    return null;
}
