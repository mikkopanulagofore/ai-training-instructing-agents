export class Game {
    private lastPlayer = ' ';
    private readonly board = new Board();

    public play(symbol: string, x: number, y: number) : void {
        if (this.lastPlayer === ' ') {
            if (symbol === 'O') {
                throw new Error("Invalid first player");
            }
        }
        else if (symbol === this.lastPlayer) {
            throw new Error("Invalid next player");
        }
        else if (this.board.tileAt(x, y).player !== ' ') {
            throw new Error("Invalid position");
        }
        this.lastPlayer = symbol;
        this.board.addtileAt(symbol, x, y);
    }

    public winner() : string {
        if (this.board.tileAt(0, 0).player !== ' ' &&
                this.board.tileAt(0, 1).player !== ' ' &&
                this.board.tileAt(0, 2).player !== ' ') {
            if (this.board.tileAt(0, 0).player ===
                    this.board.tileAt(0, 1).player &&
                    this.board.tileAt(0, 2).player === this.board.tileAt(0, 1).player) {
                return this.board.tileAt(0, 0).player;
            }
        }
        if (this.board.tileAt(1, 0).player !== ' ' &&
                this.board.tileAt(1, 1).player !== ' ' &&
                this.board.tileAt(1, 2).player !== ' ') {
            if (this.board.tileAt(1, 0).player ===
                    this.board.tileAt(1, 1).player &&
                    this.board.tileAt(1, 2).player ===
                            this.board.tileAt(1, 1).player) {
                return this.board.tileAt(1, 0).player;
            }
        }
        if (this.board.tileAt(2, 0).player !== ' ' &&
                this.board.tileAt(2, 1).player !== ' ' &&
                this.board.tileAt(2, 2).player !== ' ') {
            if (this.board.tileAt(2, 0).player ===
                    this.board.tileAt(2, 1).player &&
                    this.board.tileAt(2, 2).player ===
                            this.board.tileAt(2, 1).player) {
                return this.board.tileAt(2, 0).player;
            }
        }

        return ' ';
    }
}

interface Tile
{
    readonly x: number;
    readonly y: number;
    player: string;
}

class Board
{
    private readonly cells: Tile[] = [];

    constructor()
    {
        for (let i = 0; i < 3; i++)
        {
            for (let j = 0; j < 3; j++)
            {
                const tile : Tile = { x: i, y: j, player: ' ' };
                this.cells.push(tile);
            }
        }
    }

    public tileAt(x:  number, y: number): Tile {
        return this.cells.find((t) => t.x === x && t.y === y)!
    }

    public addtileAt(symbol: string, x: number, y: number) : void
    {
        this.cells.find((t) => t.x === x && t.y === y)!.player = symbol;
    }
}