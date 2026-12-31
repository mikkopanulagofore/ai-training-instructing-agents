export type Player = 'X' | 'O';
export type Coord = 0 | 1 | 2;
export type Cell = Player | null;

export function isPlayer(value: unknown): value is Player {
    return value === 'X' || value === 'O';
}

export function isCoord(value: unknown): value is Coord {
    return value === 0 || value === 1 || value === 2;
}

export type GameStatus =
    | { readonly kind: 'in-progress'; readonly nextPlayer: Player }
    | { readonly kind: 'won'; readonly winner: Player }
    | { readonly kind: 'draw' };
