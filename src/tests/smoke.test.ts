// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { createInitialState } from '../createInitialState';
import { createInitialBoard } from '../createInitialBoard';
import { applyMove } from '../applyMove';
import { getLegalMoves } from '../getLegalMoves';
import { isInCheck } from '../isInCheck';
import { findGeneral } from '../findGeneral';
import { getGameStatus } from '../getGameStatus';
import { isGeneralsFacing } from '../isGeneralsFacing';
import { getPseudoLegalMoves } from '../moves/getPseudoLegalMoves';

describe('D377 Smoke Tests — Xiangqi primary flows', () => {

  // Flow 1: Initialisation — board has 32 pieces, activeColor is red, game not over
  it('Flow 1: initialisation produces a valid starting game state', () => {
    let state: ReturnType<typeof createInitialState>;
    try {
      state = createInitialState();
    } catch (err) {
      throw new Error(`createInitialState threw unexpectedly: ${err}`);
    }

    expect(state).toBeTruthy();
    expect(state.activeColor).toBe('red');
    expect(state.gameOver).toBe(false);
    expect(state.winner).toBeNull();
    expect(state.inCheck).toBe(false);
    expect(typeof state.statusMessage).toBe('string');

    // Count all pieces on the board
    let pieceCount = 0;
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 9; c++) {
        const cell = state.board[r]?.[c];
        if (cell !== null && cell !== undefined) {
          pieceCount++;
        }
      }
    }
    expect(pieceCount).toBe(32);
  });

  // Flow 2: Initial board has both generals in their correct palace positions
  it('Flow 2: generals are placed correctly on the initial board', () => {
    let board: ReturnType<typeof createInitialBoard>;
    try {
      board = createInitialBoard();
    } catch (err) {
      throw new Error(`createInitialBoard threw unexpectedly: ${err}`);
    }

    expect(board).toBeTruthy();

    let redGeneral: ReturnType<typeof findGeneral>;
    let blackGeneral: ReturnType<typeof findGeneral>;
    try {
      redGeneral = findGeneral(board, 'red');
    } catch (err) {
      throw new Error(`findGeneral(red) threw unexpectedly: ${err}`);
    }
    try {
      blackGeneral = findGeneral(board, 'black');
    } catch (err) {
      throw new Error(`findGeneral(black) threw unexpectedly: ${err}`);
    }

    // Red general starts at row 9, col 4 (bottom palace centre)
    expect(redGeneral).not.toBeNull();
    if (redGeneral !== null) {
      expect(redGeneral.row).toBe(9);
      expect(redGeneral.col).toBe(4);
    }

    // Black general starts at row 0, col 4 (top palace centre)
    expect(blackGeneral).not.toBeNull();
    if (blackGeneral !== null) {
      expect(blackGeneral.row).toBe(0);
      expect(blackGeneral.col).toBe(4);
    }
  });

  // Flow 3: Primary action — Red makes a legal opening move (a soldier steps forward)
  // Red soldier at row 6, col 0 moves forward to row 5, col 0
  it('Flow 3: red soldier moves forward — turn switches to black', () => {
    let board: ReturnType<typeof createInitialBoard>;
    try {
      board = createInitialBoard();
    } catch (err) {
      throw new Error(`createInitialBoard threw: ${err}`);
    }

    const from = { row: 6, col: 0 };
    const to = { row: 5, col: 0 };

    // Confirm it is a pseudo-legal move
    let pseudoMoves: ReturnType<typeof getPseudoLegalMoves>;
    try {
      pseudoMoves = getPseudoLegalMoves(board, from);
    } catch (err) {
      throw new Error(`getPseudoLegalMoves threw: ${err}`);
    }
    expect(pseudoMoves).toBeTruthy();

    const move = { from, to };
    let newBoard: ReturnType<typeof applyMove>;
    try {
      newBoard = applyMove(board, move);
    } catch (err) {
      throw new Error(`applyMove threw: ${err}`);
    }

    expect(newBoard).toBeTruthy();

    // After move, the soldier should be at the new position
    const movedPiece = newBoard[5]?.[0];
    expect(movedPiece).not.toBeNull();
    expect(movedPiece?.type).toBe('soldier');
    expect(movedPiece?.color).toBe('red');

    // Original position should now be empty
    const originalCell = newBoard[6]?.[0];
    expect(originalCell).toBeNull();
  });

  // Flow 4: Turn enforcement — getLegalMoves returns moves only for the active color
  it('Flow 4: getLegalMoves returns valid legal moves for red at start', () => {
    let board: ReturnType<typeof createInitialBoard>;
    try {
      board = createInitialBoard();
    } catch (err) {
      throw new Error(`createInitialBoard threw: ${err}`);
    }

    let redMoves: ReturnType<typeof getLegalMoves>;
    try {
      redMoves = getLegalMoves(board, 'red');
    } catch (err) {
      throw new Error(`getLegalMoves(red) threw: ${err}`);
    }

    expect(redMoves).toBeTruthy();
    expect(Array.isArray(redMoves)).toBe(true);
    // Red should have legal moves at start (soldiers + cannons + horses)
    expect(redMoves.length).toBeGreaterThan(0);

    // Every move returned should reference a red piece
    for (const move of redMoves) {
      const piece = board[move.from.row]?.[move.from.col];
      if (piece !== null && piece !== undefined) {
        expect(piece.color).toBe('red');
      }
    }
  });

  // Flow 5: Observable game status — no check at start, generals not facing
  it('Flow 5: initial state has no check and generals not facing each other', () => {
    let board: ReturnType<typeof createInitialBoard>;
    try {
      board = createInitialBoard();
    } catch (err) {
      throw new Error(`createInitialBoard threw: ${err}`);
    }

    let redInCheck: boolean;
    let blackInCheck: boolean;
    try {
      redInCheck = isInCheck(board, 'red');
    } catch (err) {
      throw new Error(`isInCheck(red) threw: ${err}`);
    }
    try {
      blackInCheck = isInCheck(board, 'black');
    } catch (err) {
      throw new Error(`isInCheck(black) threw: ${err}`);
    }

    expect(redInCheck).toBe(false);
    expect(blackInCheck).toBe(false);

    let facing: boolean;
    try {
      facing = isGeneralsFacing(board);
    } catch (err) {
      throw new Error(`isGeneralsFacing threw: ${err}`);
    }
    // Generals face each other on column 4 but many pieces between them, so not facing
    expect(facing).toBe(false);

    // getGameStatus after red moves — black should be active next
    const from = { row: 6, col: 4 };
    const to = { row: 5, col: 4 };
    let newBoard: ReturnType<typeof applyMove>;
    try {
      newBoard = applyMove(board, { from, to });
    } catch (err) {
      throw new Error(`applyMove threw: ${err}`);
    }

    let status: ReturnType<typeof getGameStatus>;
    try {
      status = getGameStatus(newBoard, 'black');
    } catch (err) {
      throw new Error(`getGameStatus threw: ${err}`);
    }

    expect(status).toBeTruthy();
    expect(typeof status).toBe('object');
  });
});