
import { Game } from "./Game"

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
});
