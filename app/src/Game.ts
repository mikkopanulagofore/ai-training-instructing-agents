import { Board } from './Board';
import { findWinner } from './lines';
import { isCoord, isPlayer, type Coord, type GameStatus, type Player } from './types';

export class Game {
    #lastPlayer: Player | null = null;
    readonly #board = new Board();

    public play(player: Player, x: Coord, y: Coord): void {
        if (this.status().kind !== 'in-progress') {
            throw new Error('Game is over');
        }
        if (!isPlayer(player)) {
            throw new Error('Invalid player');
        }
        if (!isCoord(x) || !isCoord(y)) {
            throw new Error('Invalid position');
        }
        if (this.#lastPlayer === null && player !== 'X') {
            throw new Error('Invalid first player');
        }
        if (player === this.#lastPlayer) {
            throw new Error('Invalid next player');
        }
        this.#board.place(player, x, y);
        this.#lastPlayer = player;
    }

    public winner(): Player | null {
        const status = this.status();
        return status.kind === 'won' ? status.winner : null;
    }

    public status(): GameStatus {
        const winner = findWinner(this.#board);
        if (winner !== null) {
            return { kind: 'won', winner };
        }
        if (this.#board.isFull()) {
            return { kind: 'draw' };
        }
        return { kind: 'in-progress', nextPlayer: this.#lastPlayer === 'X' ? 'O' : 'X' };
    }
}
