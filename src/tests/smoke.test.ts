// bloom-deps: vitest@^1 @vitest/ui@^1 react@^18 react-dom@^18 @testing-library/react@^14 @testing-library/jest-dom@^6 jsdom@^24

import { describe, it, expect, beforeEach } from 'vitest';
import { createInitialState, INITIAL_BOARD, cloneBoard } from '../types';
import { getAllLegalMoves } from '../moves/allLegalMoves';
import { getLegalMoves } from '../moves/legalMoves';
import { applyMove } from '../moves/applyMove';
import { isInCheck } from '../detection/isInCheck';
import { checkGameOver } from '../detection/checkGameOver';
import { findGeneralPosition } from '../detection/findGeneral';

describe('Flow 1: Initialisation — createInitialState returns a valid initial game state', () => {
  it('creates a game state with activeColor red', () => {
    const state = createInitialState();
    expect(state).toBeTruthy();
    expect(state.activeColor).toBe('red');
  });

  it('creates a game state with gameOver false and empty message', () => {
    const state = createInitialState();
    expect(state.gameOver).toBe(false);
    expect(state.gameOverMessage).toBe('');
  });

  it('creates a game state with inCheck null', () => {
    const state = createInitialState();
    expect(state.inCheck).toBeNull();
  });

  it('creates a board with 10 rows and 9 columns', () => {
    const state = createInitialState();
    expect(state.board).toHaveLength(10);
    for (const row of state.board) {
      expect(row).toHaveLength(9);
    }
  });

  it('places both generals on the initial board', () => {
    const state = createInitialState();
    const redGeneral = findGeneralPosition(state.board, 'red');
    const blackGeneral = findGeneralPosition(state.board, 'black');
    expect(redGeneral).not.toBeNull();
    expect(blackGeneral).not.toBeNull();
    expect(redGeneral!.row).toBeGreaterThanOrEqual(7);
    expect(redGeneral!.row).toBeLessThanOrEqual(9);
    expect(redGeneral!.col).toBeGreaterThanOrEqual(3);
    expect(redGeneral!.col).toBeLessThanOrEqual(5);
    expect(blackGeneral!.row).toBeGreaterThanOrEqual(0);
    expect(blackGeneral!.row).toBeLessThanOrEqual(2);
    expect(blackGeneral!.col).toBeGreaterThanOrEqual(3);
    expect(blackGeneral!.col).toBeLessThanOrEqual(5);
  });
});

describe('Flow 2: Red has legal moves at game start (turn alternation readiness)', () => {
  it('getAllLegalMoves returns a non-empty array for red at start', () => {
    const state = createInitialState();
    const moves = getAllLegalMoves(state.board, 'red');
    expect(moves).toBeTruthy();
    expect(Array.isArray(moves)).toBe(true);
    expect(moves.length).toBeGreaterThan(0);
  });

  it('getAllLegalMoves returns a non-empty array for black at start', () => {
    const state = createInitialState();
    const moves = getAllLegalMoves(state.board, 'black');
    expect(moves).toBeTruthy();
    expect(Array.isArray(moves)).toBe(true);
    expect(moves.length).toBeGreaterThan(0);
  });

  it('no moves from start leave the red general in check', () => {
    const state = createInitialState();
    const moves = getAllLegalMoves(state.board, 'red');
    for (const move of moves) {
      const newBoard = applyMove(state.board, move);
      expect(isInCheck(newBoard, 'red')).toBe(false);
    }
  });
});

describe('Flow 3: Primary action — executing a move transitions state correctly', () => {
  it('a legal red move can be found and applied, producing a new board', () => {
    const state = createInitialState();
    const moves = getAllLegalMoves(state.board, 'red');
    expect(moves.length).toBeGreaterThan(0);
    const move = moves[0];
    const newBoard = applyMove(state.board, move);
    expect(newBoard).toBeTruthy();
    expect(newBoard).not.toBe(state.board);
    // The piece moved from its original square
    expect(newBoard[move.from.row][move.from.col]).toBeNull();
    // The piece arrived at the destination
    expect(newBoard[move.to.row][move.to.col]).not.toBeNull();
  });

  it('after a red chariot-style move, the destination has the correct piece type', () => {
    const state = createInitialState();
    const moves = getAllLegalMoves(state.board, 'red');
    const move = moves[0];
    const originalPiece = state.board[move.from.row][move.from.col];
    const newBoard = applyMove(state.board, move);
    const arrivedPiece = newBoard[move.to.row][move.to.col];
    expect(arrivedPiece).not.toBeNull();
    expect(arrivedPiece!.type).toBe(originalPiece!.type);
    expect(arrivedPiece!.color).toBe('red');
  });

  it('applied move does not mutate the original board', () => {
    const state = createInitialState();
    const originalBoardSnapshot = state.board.map(row => [...row]);
    const moves = getAllLegalMoves(state.board, 'red');
    const move = moves[0];
    applyMove(state.board, move);
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 9; c++) {
        expect(state.board[r][c]).toBe(originalBoardSnapshot[r][c]);
      }
    }
  });
});

describe('Flow 4: Turn alternation — after red moves, it is blacks turn', () => {
  it('after red makes a move, black should have legal moves (game continues)', () => {
    const state = createInitialState();
    const redMoves = getAllLegalMoves(state.board, 'red');
    expect(redMoves.length).toBeGreaterThan(0);
    const move = redMoves[0];
    const newBoard = applyMove(state.board, move);
    // Now it is black's turn
    const blackMoves = getAllLegalMoves(newBoard, 'black');
    expect(blackMoves).toBeTruthy();
    expect(Array.isArray(blackMoves)).toBe(true);
    expect(blackMoves.length).toBeGreaterThan(0);
  });

  it('game is not over after first red move', () => {
    const state = createInitialState();
    const redMoves = getAllLegalMoves(state.board, 'red');
    const move = redMoves[0];
    const newBoard = applyMove(state.board, move);
    const result = checkGameOver(newBoard, 'black');
    expect(result).toBeTruthy();
    expect(result.gameOver).toBe(false);
    expect(result.message).toBe('');
  });

  it('inCheck is false for both sides at game start', () => {
    const state = createInitialState();
    expect(isInCheck(state.board, 'red')).toBe(false);
    expect(isInCheck(state.board, 'black')).toBe(false);
  });
});

describe('Flow 5: New game reset — board returns to initial state', () => {
  it('cloneBoard produces an equivalent but distinct board', () => {
    const state = createInitialState();
    const cloned = cloneBoard(state.board);
    expect(cloned).not.toBe(state.board);
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 9; c++) {
        expect(cloned[r][c]).toEqual(state.board[r][c]);
      }
    }
  });

  it('after simulating moves, createInitialState still returns the original layout', () => {
    const state = createInitialState();
    const moves = getAllLegalMoves(state.board, 'red');
    const move = moves[0];
    applyMove(state.board, move);
    // Reset
    const freshState = createInitialState();
    expect(freshState.activeColor).toBe('red');
    expect(freshState.gameOver).toBe(false);
    expect(freshState.inCheck).toBeNull();
    // Generals are back in original positions
    const redGeneral = findGeneralPosition(freshState.board, 'red');
    const blackGeneral = findGeneralPosition(freshState.board, 'black');
    const origRedGeneral = findGeneralPosition(INITIAL_BOARD, 'red');
    const origBlackGeneral = findGeneralPosition(INITIAL_BOARD, 'black');
    expect(redGeneral).toEqual(origRedGeneral);
    expect(blackGeneral).toEqual(origBlackGeneral);
  });

  it('getLegalMoves returns a truthy array for a valid position at start', () => {
    const state = createInitialState();
    // Red soldier is at row 6 in standard Xiangqi setup
    // Find a red piece that has legal moves
    let found = false;
    for (let r = 0; r < 10 && !found; r++) {
      for (let c = 0; c < 9 && !found; c++) {
        const piece = state.board[r][c];
        if (piece && piece.color === 'red') {
          const moves = getLegalMoves(state.board, { row: r, col: c });
          if (moves.length > 0) {
            expect(moves).toBeTruthy();
            expect(Array.isArray(moves)).toBe(true);
            expect(moves[0].from.row).toBe(r);
            expect(moves[0].from.col).toBe(c);
            found = true;
          }
        }
      }
    }
    expect(found).toBe(true);
  });
});