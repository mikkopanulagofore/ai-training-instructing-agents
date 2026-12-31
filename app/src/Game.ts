import { Board } from './Board';
import { findWinner } from './lines';
import { isCoord, isPlayer, type Player } from './types';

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

    public winner(): Player | null {
        return findWinner(this.board);
    }
}
