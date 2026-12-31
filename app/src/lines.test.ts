import { Board } from './Board';
import { LINES, findWinner } from './lines';
import type { Player, Coord } from './types';

function boardFrom(rows: readonly string[]): Board {
    const board = new Board();
    rows.forEach((row, x) => {
        [...row].forEach((ch, y) => {
            if (ch === 'X' || ch === 'O') {
                board.place(ch satisfies Player, x as Coord, y as Coord);
            }
        });
    });
    return board;
}

describe('LINES', () => {
    it('has 8 unique lines', () => {
        expect(LINES).toHaveLength(8);
        expect(new Set(LINES.map((line) => JSON.stringify(line))).size).toBe(8);
    });
});

describe('findWinner', () => {
    it.each(LINES)('returns the player for line %j', (...line) => {
        const board = new Board();
        for (const [x, y] of line) {
            board.place('X', x, y);
        }
        expect(findWinner(board)).toBe('X');
    });

    it('returns null for an empty board', () => {
        expect(findWinner(new Board())).toBeNull();
    });

    it('returns null for two in a line', () => {
        expect(findWinner(boardFrom(['XX.', '...', '...']))).toBeNull();
    });

    it('returns null for a full board with no line', () => {
        expect(findWinner(boardFrom(['XOX', 'XOO', 'OXX']))).toBeNull();
    });
});
