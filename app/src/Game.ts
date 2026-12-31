import { Board } from './Board';
import { isCoord, isPlayer, type Coord } from './types';

const ROWS: readonly Coord[] = [0, 1, 2];

export class Game {
    private lastPlayer = ' ';
    private readonly board = new Board();

    public play(symbol: string, x: number, y: number): void {
        if (!isPlayer(symbol)) {
            throw new Error('Invalid player');
        }
        if (!isCoord(x) || !isCoord(y)) {
            throw new Error('Invalid position');
        }
        if (this.lastPlayer === ' ') {
            if (symbol === 'O') {
                throw new Error('Invalid first player');
            }
        } else if (symbol === this.lastPlayer) {
            throw new Error('Invalid next player');
        } else if (this.board.cellAt(x, y) !== null) {
            throw new Error('Invalid position');
        }
        this.lastPlayer = symbol;
        this.board.place(symbol, x, y);
    }

    public winner(): string {
        for (const x of ROWS) {
            const first = this.board.cellAt(x, 0);
            if (first !== null && first === this.board.cellAt(x, 1) && first === this.board.cellAt(x, 2)) {
                return first;
            }
        }
        return ' ';
    }
}
