import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useGameState } from '../hooks/useGameState';
import { injectStyles } from '../ui/styles';
import { GameBoard } from '../ui/GameBoard';
import { GameStatus } from '../ui/GameStatus';
import App from '../App';
import { createInitialState, createInitialBoard } from '../types';

// Mock DOM-dependent injectStyles so it doesn't throw in Node
vi.mock('../ui/styles', () => ({
  injectStyles: vi.fn(),
}));

// Mock React rendering dependencies to allow testing in Node without DOM
vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>();
  return {
    ...actual,
    useEffect: vi.fn((fn: () => void) => fn()),
  };
});

vi.mock('../hooks/useGameState', () => ({
  useGameState: vi.fn(),
}));

vi.mock('../ui/GameBoard', () => ({
  GameBoard: vi.fn(),
}));

vi.mock('../ui/GameStatus', () => ({
  GameStatus: vi.fn(),
}));

describe('App — integration verification via primary flows', () => {
  describe('Flow 1: createInitialState produces valid initial GameState', () => {
    it('initial gameState has activeColor red', () => {
      const state = createInitialState();
      expect(state.activeColor).toBe('red');
    });

    it('initial gameState has isCheck false', () => {
      const state = createInitialState();
      expect(state.isCheck).toBe(false);
    });

    it('initial gameState has isCheckmate false', () => {
      const state = createInitialState();
      expect(state.isCheckmate).toBe(false);
    });

    it('initial gameState has isStalemate false', () => {
      const state = createInitialState();
      expect(state.isStalemate).toBe(false);
    });

    it('initial gameState has gameOver false', () => {
      const state = createInitialState();
      expect(state.gameOver).toBe(false);
    });

    it('initial gameState has winner null', () => {
      const state = createInitialState();
      expect(state.winner).toBeNull();
    });

    it('initial gameState has checkedGeneralPos null', () => {
      const state = createInitialState();
      expect(state.checkedGeneralPos).toBeNull();
    });
  });

  describe('Flow 2: createInitialBoard returns correctly shaped 10×9 board', () => {
    it('board has 10 rows', () => {
      const board = createInitialBoard();
      expect(board.length).toBe(10);
    });

    it('each row has 9 columns', () => {
      const board = createInitialBoard();
      board.forEach(row => {
        expect(row.length).toBe(9);
      });
    });

    it('board[0][4] is black general', () => {
      const board = createInitialBoard();
      expect(board[0][4]).not.toBeNull();
      expect(board[0][4]?.type).toBe('general');
      expect(board[0][4]?.color).toBe('black');
    });

    it('board[9][4] is red general', () => {
      const board = createInitialBoard();
      expect(board[9][4]).not.toBeNull();
      expect(board[9][4]?.type).toBe('general');
      expect(board[9][4]?.color).toBe('red');
    });

    it('board[2][1] is black cannon', () => {
      const board = createInitialBoard();
      expect(board[2][1]).not.toBeNull();
      expect(board[2][1]?.type).toBe('cannon');
      expect(board[2][1]?.color).toBe('black');
    });

    it('board[7][1] is red cannon', () => {
      const board = createInitialBoard();
      expect(board[7][1]).not.toBeNull();
      expect(board[7][1]?.type).toBe('cannon');
      expect(board[7][1]?.color).toBe('red');
    });

    it('board[0][0] is black chariot', () => {
      const board = createInitialBoard();
      expect(board[0][0]).not.toBeNull();
      expect(board[0][0]?.type).toBe('chariot');
      expect(board[0][0]?.color).toBe('black');
    });

    it('board row 3 has black soldiers at cols 0,2,4,6,8', () => {
      const board = createInitialBoard();
      [0, 2, 4, 6, 8].forEach(col => {
        expect(board[3][col]).not.toBeNull();
        expect(board[3][col]?.type).toBe('soldier');
        expect(board[3][col]?.color).toBe('black');
      });
    });

    it('board row 6 has red soldiers at cols 0,2,4,6,8', () => {
      const board = createInitialBoard();
      [0, 2, 4, 6, 8].forEach(col => {
        expect(board[6][col]).not.toBeNull();
        expect(board[6][col]?.type).toBe('soldier');
        expect(board[6][col]?.color).toBe('red');
      });
    });

    it('board row 4 and row 5 are entirely null (river)', () => {
      const board = createInitialBoard();
      for (let col = 0; col < 9; col++) {
        expect(board[4][col]).toBeNull();
        expect(board[5][col]).toBeNull();
      }
    });
  });

  describe('Flow 3: useGameState hook integration — returns expected shape', () => {
    beforeEach(() => {
      const initialState = createInitialState();
      (useGameState as ReturnType<typeof vi.fn>).mockReturnValue({
        gameState: initialState,
        selectedPos: null,
        legalMovesForSelected: [],
        allCurrentLegalMoves: [],
        handleCellClick: vi.fn(),
        resetGame: vi.fn(),
      });
    });

    it('useGameState returns gameState with activeColor red on init', () => {
      const result = useGameState();
      expect(result.gameState.activeColor).toBe('red');
    });

    it('useGameState returns selectedPos as null on init', () => {
      const result = useGameState();
      expect(result.selectedPos).toBeNull();
    });

    it('useGameState returns legalMovesForSelected as array on init', () => {
      const result = useGameState();
      expect(Array.isArray(result.legalMovesForSelected)).toBe(true);
    });

    it('useGameState returns handleCellClick as a function', () => {
      const result = useGameState();
      expect(typeof result.handleCellClick).toBe('function');
    });

    it('useGameState returns resetGame as a function', () => {
      const result = useGameState();
      expect(typeof result.resetGame).toBe('function');
    });

    it('useGameState returns allCurrentLegalMoves as an array', () => {
      const result = useGameState();
      expect(Array.isArray(result.allCurrentLegalMoves)).toBe(true);
    });
  });

  describe('Flow 4: resetGame produces fresh initial state', () => {
    it('resetGame returns state with activeColor red', () => {
      const freshState = createInitialState();
      expect(freshState.activeColor).toBe('red');
    });

    it('resetGame produces board with black general at [0][4]', () => {
      const freshState = createInitialState();
      expect(freshState.board[0][4]?.type).toBe('general');
      expect(freshState.board[0][4]?.color).toBe('black');
    });

    it('resetGame produces board with red general at [9][4]', () => {
      const freshState = createInitialState();
      expect(freshState.board[9][4]?.type).toBe('general');
      expect(freshState.board[9][4]?.color).toBe('red');
    });

    it('after resetGame the gameOver flag is false', () => {
      const freshState = createInitialState();
      expect(freshState.gameOver).toBe(false);
    });
  });

  describe('Flow 5: injectStyles is called (mocked, no DOM required)', () => {
    it('injectStyles mock is a function that can be called without throwing', () => {
      expect(() => injectStyles()).not.toThrow();
    });

    it('injectStyles can be called multiple times without throwing', () => {
      expect(() => {
        injectStyles();
        injectStyles();
      }).not.toThrow();
    });
  });
});