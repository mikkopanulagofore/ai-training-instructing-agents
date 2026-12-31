import { Board } from './Board';
import { isCoord, isPlayer, type Coord } from './types';

const COORDS: readonly Coord[] = [0, 1, 2];

describe('Board', () => {
    let board: Board;

    beforeEach(() => {
        board = new Board();
    });

    it('a new board is empty', () => {
        for (const x of COORDS) {
            for (const y of COORDS) {
                expect(board.cellAt(x, y)).toBeNull();
            }
        }
        expect(board.isFull()).toBe(false);
    });

    it('place stores the player', () => {
        board.place('X', 1, 2);
        expect(board.cellAt(1, 2)).toBe('X');
        expect(board.cellAt(2, 1)).toBeNull();
    });

    it('place rejects an occupied cell', () => {
        board.place('X', 0, 0);
        expect(() => board.place('O', 0, 0)).toThrow('Invalid position');
    });

    it.each([3, -1, 1.5, NaN])('place rejects off-board coordinates (%p)', (v) => {
        expect(() => board.place('X', v as never, 0)).toThrow('Invalid position');
        expect(() => board.place('X', 0, v as never)).toThrow('Invalid position');
    });

    it('isFull is true after 9 placements', () => {
        for (const x of COORDS) {
            for (const y of COORDS) {
                board.place((x + y) % 2 === 0 ? 'X' : 'O', x, y);
            }
        }
        expect(board.isFull()).toBe(true);
    });

    it('cellAt returns a value, not a live reference', () => {
        board.place('X', 0, 0);
        expect(board.cellAt(0, 0)).toBe('X');
        expect(Object.keys(board)).toEqual([]);
    });
});

describe('guards', () => {
    it.each(['X', 'O'])('isPlayer accepts %p', (v) => {
        expect(isPlayer(v)).toBe(true);
    });

    it.each([' ', 'x', 'Z', '', undefined, 0])('isPlayer rejects %p', (v) => {
        expect(isPlayer(v)).toBe(false);
    });

    it.each([0, 1, 2])('isCoord accepts %p', (v) => {
        expect(isCoord(v)).toBe(true);
    });

    it.each([3, -1, 1.5, NaN, '1', undefined])('isCoord rejects %p', (v) => {
        expect(isCoord(v)).toBe(false);
    });
});
