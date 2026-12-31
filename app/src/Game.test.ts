
import { Game } from "./Game"
import type { Coord, Player } from "./types"

describe('TicTacToe game', () => {
    let game : Game;

    beforeEach(() => {
        game = new Game();
    });

    it('should not allow player O to play first', () => {
        expect(() => game.play('O', 0, 0)).toThrow('Invalid first player');
    });

    it('should not allow player x to play twice in a row', () =>{
        game.play('X', 0, 0);
        expect(() => game.play('X', 1, 0)).toThrow('Invalid next player');
    });
    
    it('should not allow a player to play in last played position', () => {
        game.play('X', 0, 0);
        expect(() => game.play('O', 0, 0)).toThrow('Invalid position');
    });
    
    it('should not allow a player to play in any played position', () => {
        game.play('X', 0, 0);
        game.play('O', 1, 0);
        expect(() => game.play('X', 0, 0)).toThrow('Invalid position');
    });
    
    it('should declare player X as winner if it plays three in top row', () =>{
        game.play('X', 0, 0);
        game.play('O', 1, 0);
        game.play('X', 0, 1);
        game.play('O', 1, 1);
        game.play('X', 0, 2);
        
        const winner = game.winner();
        
        expect(winner).toBe("X");
    });
    
    it('should declare player O as winner if it plays three in top row', () => {
        game.play('X', 1, 0);
        game.play('O', 0, 0);
        game.play('X', 1, 1);
        game.play('O', 0, 1);
        game.play('X', 2, 2);
        game.play('O', 0, 2);
        
        const winner = game.winner();
        
        expect(winner).toBe("O");
    });
    
    it('should declare player X as winner if it plays three in middle row', () => {
        game.play('X', 1, 0);
        game.play('O', 0, 0);
        game.play('X', 1, 1);
        game.play('O', 0, 1);
        game.play('X', 1, 2);
       
        const winner = game.winner();
        
        expect(winner).toBe("X");
    });
    
    it('should declare player O as winner if it plays three in middle row', () => {
        game.play('X', 0, 0);
        game.play('O', 1, 0);
        game.play('X', 2, 1);
        game.play('O', 1, 1);
        game.play('X', 2, 2);
        game.play('O', 1, 2);
        
        const winner = game.winner();
        
        expect(winner).toBe("O");
    });
    
    it('should declare player X as winner if it plays three in bottom row', () => {
        game.play('X', 2, 0);
        game.play('O', 0, 0);
        game.play('X', 2, 1);
        game.play('O', 0, 1);
        game.play('X', 2, 2);
        
        const winner = game.winner();
        
        expect(winner).toBe("X");
    });
    
    it('should declare player O as winner if it plays three in bottom row', () => {
        game.play('X', 0, 0);
        game.play('O', 2, 0);
        game.play('X', 1, 1);
        game.play('O', 2, 1);
        game.play('X', 0, 1);
        game.play('O', 2, 2);
        
        const winner = game.winner();
        
        expect(winner).toBe("O");
    });

    it('declares X winner on the left column', () => {
        game.play('X', 0, 0);
        game.play('O', 0, 1);
        game.play('X', 1, 0);
        game.play('O', 1, 1);
        game.play('X', 2, 0);

        expect(game.winner()).toBe('X');
    });

    it('declares O winner on the anti-diagonal', () => {
        game.play('X', 0, 0);
        game.play('O', 0, 2);
        game.play('X', 1, 0);
        game.play('O', 1, 1);
        game.play('X', 2, 2);
        game.play('O', 2, 0);

        expect(game.winner()).toBe('O');
    });

    it('no winner yet returns null', () => {
        game.play('X', 0, 0);

        expect(game.winner()).toBeNull();
    });

    it('rejects a symbol that is not X or O', () => {
        expect(() => game.play('Z' as never, 0, 0)).toThrow('Invalid player');
        expect(() => game.play(' ' as never, 0, 0)).toThrow('Invalid player');
    });

    it('rejects a non-player symbol at compile time', () => {
        // @ts-expect-error 'Z' is not a Player
        expect(() => game.play('Z', 0, 0)).toThrow('Invalid player');
    });

    it('rejects off-board coordinates', () => {
        expect(() => game.play('X', 3 as never, 0)).toThrow('Invalid position');
    });

    describe('status', () => {
        type Move = readonly [Player, Coord, Coord];
        const playAll = (moves: readonly Move[]): void => {
            for (const [p, x, y] of moves) {
                game.play(p, x, y);
            }
        };
        const topRowXWin: readonly Move[] = [['X', 0, 0], ['O', 1, 0], ['X', 0, 1], ['O', 1, 1], ['X', 0, 2]];

        it('a new game is in progress with X to move', () => {
            expect(game.status()).toEqual({ kind: 'in-progress', nextPlayer: 'X' });
            game.play('X', 0, 0);
            expect(game.status()).toEqual({ kind: 'in-progress', nextPlayer: 'O' });
        });

        it('reports a win', () => {
            playAll(topRowXWin);
            expect(game.status()).toEqual({ kind: 'won', winner: 'X' });
        });

        it('rejects moves after a win', () => {
            playAll(topRowXWin);
            expect(() => game.play('O', 2, 2)).toThrow('Game is over');
        });

        it('reports a draw', () => {
            playAll([['X', 0, 0], ['O', 0, 1], ['X', 0, 2], ['O', 1, 1], ['X', 1, 0],
                ['O', 2, 0], ['X', 1, 2], ['O', 2, 2], ['X', 2, 1]]);
            expect(game.status()).toEqual({ kind: 'draw' });
            expect(() => game.play('O', 0, 0)).toThrow('Game is over');
        });

        it('a win that fills the board is a win, not a draw', () => {
            playAll([['X', 0, 0], ['O', 0, 1], ['X', 0, 2], ['O', 1, 0], ['X', 1, 1],
                ['O', 2, 2], ['X', 1, 2], ['O', 2, 1], ['X', 2, 0]]);
            expect(game.status()).toEqual({ kind: 'won', winner: 'X' });
        });
    });

    it('does not expose its board or turn state to JS callers', () => {
        game.play('X', 0, 0);
        expect(Object.keys(game)).toEqual([]);
        expect((game as unknown as Record<string, unknown>)['board']).toBeUndefined();
    });
});
