import { isCoord, type Cell, type Coord, type Player } from './types';

const SIZE = 3;

export class Board {
    readonly #cells: Cell[][] = Array.from({ length: SIZE }, () =>
        Array.from({ length: SIZE }, (): Cell => null),
    );

    public cellAt(x: Coord, y: Coord): Cell {
        return this.#row(x)[this.#checked(y)] ?? null;
    }

    public place(player: Player, x: Coord, y: Coord): void {
        const row = this.#row(x);
        const col = this.#checked(y);
        if (row[col] !== null) {
            throw new Error('Invalid position');
        }
        row[col] = player;
    }

    public isFull(): boolean {
        return this.#cells.every((row) => row.every((cell) => cell !== null));
    }

    #row(x: Coord): Cell[] {
        const row = this.#cells[this.#checked(x)];
        if (row === undefined) {
            throw new Error('Invalid position');
        }
        return row;
    }

    #checked(value: Coord): Coord {
        if (!isCoord(value)) {
            throw new Error('Invalid position');
        }
        return value;
    }
}
