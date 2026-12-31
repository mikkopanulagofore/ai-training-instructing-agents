import { Board } from './Board';
import { findWinner } from './lines';
import { isCoord, isPlayer, type Coord, type Player } from './types';

export class Game {
    private lastPlayer: Player | null = null;
    private readonly board = new Board();

    public play(player: Player, x: Coord, y: Coord): void {
        if (!isPlayer(player)) {
            throw new Error('Invalid player');
        }
        if (!isCoord(x) || !isCoord(y)) {
            throw new Error('Invalid position');
        }
        if (this.lastPlayer === null && player !== 'X') {
            throw new Error('Invalid first player');
        }
        if (player === this.lastPlayer) {
            throw new Error('Invalid next player');
        }
        this.board.place(player, x, y);
        this.lastPlayer = player;
    }

    public winner(): Player | null {
        return findWinner(this.board);
    }
}
