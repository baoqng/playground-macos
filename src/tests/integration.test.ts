import { describe, it, expect } from 'vitest';
import { createInitialBoard, createInitialGameState } from '../types';
import { getGameStatus } from '../detection/gameStatus';
import { getAllLegalMoves } from '../moves/allLegalMoves';
import { applyMove } from '../moves/applyMove';
import { getPieceSymbol } from '../ui/pieceSymbol';
import { findGeneralPosition } from '../detection/findGeneral';
import { isInCheck } from '../detection/isInCheck';

describe('App integration: primary flows', () => {
  it('flow 1 — initialisation: createInitialGameState returns well-formed GameState', () => {  // [EXPECTED: unconfirmed]
    const state = createInitialGameState();
    expect(state).toBeTruthy();
    expect(state.activeColor).toBe('red');
    expect(state.status).toBe('playing');
    expect(Array.isArray(state.board)).toBe(true);
    expect(state.board).toHaveLength(10);
    expect(state.board[0]).toHaveLength(9);
  });

  it('flow 2 — initialisation: initial board has correct piece placement per behavioral contract', () => {  // [EXPECTED: unconfirmed]
    const board = createInitialBoard();
    expect(board[0][0]).toMatchObject({ type: 'chariot', color: 'black' });
    expect(board[0][1]).toMatchObject({ type: 'horse', color: 'black' });
    expect(board[0][4]).toMatchObject({ type: 'general', color: 'black' });
    expect(board[9][4]).toMatchObject({ type: 'general', color: 'red' });
    expect(board[9][0]).toMatchObject({ type: 'chariot', color: 'red' });
    expect(board[9][1]).toMatchObject({ type: 'horse', color: 'red' });
    expect(board[6][0]).toMatchObject({ type: 'soldier', color: 'red' });
    expect(board[3][0]).toMatchObject({ type: 'soldier', color: 'black' });
    expect(board[7][1]).toMatchObject({ type: 'cannon', color: 'red' });
    expect(board[2][1]).toMatchObject({ type: 'cannon', color: 'black' });
    // Empty rows
    for (let col = 0; col < 9; col++) {
      expect(board[1][col]).toBeNull();
      expect(board[4][col]).toBeNull();
      expect(board[5][col]).toBeNull();
      expect(board[8][col]).toBeNull();
    }
  });

  it('flow 3 — initial game status is playing', () => {  // [EXPECTED: unconfirmed]
    const board = createInitialBoard();
    const status = getGameStatus(board, 'red');
    expect(status).toBe('playing');
  });

  it('flow 4 — red has legal moves at game start', () => {  // [EXPECTED: unconfirmed]
    const board = createInitialBoard();
    const moves = getAllLegalMoves(board, 'red');
    expect(Array.isArray(moves)).toBe(true);
    expect(moves.length).toBeGreaterThan(0);
    // Each move should have from and to with row and col
    const firstMove = moves[0];
    expect(firstMove).toHaveProperty('from');
    expect(firstMove).toHaveProperty('to');
    expect(typeof firstMove.from.row).toBe('number');
    expect(typeof firstMove.from.col).toBe('number');
    expect(typeof firstMove.to.row).toBe('number');
    expect(typeof firstMove.to.col).toBe('number');
  });

  it('flow 5 — black has legal moves at game start', () => {  // [EXPECTED: unconfirmed]
    const board = createInitialBoard();
    const moves = getAllLegalMoves(board, 'black');
    expect(Array.isArray(moves)).toBe(true);
    expect(moves.length).toBeGreaterThan(0);
  });

  it('flow 6 — applyMove returns new board; source empty, destination filled', () => {  // [EXPECTED: unconfirmed]
    const board = createInitialBoard();
    // Red soldier at [6][0] can move forward (to [5][0])
    const move = { from: { row: 6, col: 0 }, to: { row: 5, col: 0 } };
    const newBoard = applyMove(board, move);
    expect(newBoard).not.toBe(board);
    expect(newBoard[6][0]).toBeNull();
    expect(newBoard[5][0]).toMatchObject({ type: 'soldier', color: 'red' });
    // Original board unchanged
    expect(board[6][0]).toMatchObject({ type: 'soldier', color: 'red' });
    expect(board[5][0]).toBeNull();
  });

  it('flow 7 — game status after a move is still playing', () => {  // [EXPECTED: unconfirmed]
    const board = createInitialBoard();
    const move = { from: { row: 6, col: 0 }, to: { row: 5, col: 0 } };
    const newBoard = applyMove(board, move);
    const status = getGameStatus(newBoard, 'black');
    expect(status).toBe('playing');
  });

  it('flow 8 — turn alternation: after red moves, black should have legal moves', () => {  // [EXPECTED: unconfirmed]
    const board = createInitialBoard();
    const move = { from: { row: 6, col: 0 }, to: { row: 5, col: 0 } };
    const newBoard = applyMove(board, move);
    const blackMoves = getAllLegalMoves(newBoard, 'black');
    expect(blackMoves.length).toBeGreaterThan(0);
  });

  it('flow 9 — getPieceSymbol returns correct Chinese characters for initial pieces', () => {  // [EXPECTED: unconfirmed]
    expect(getPieceSymbol({ type: 'general', color: 'red' })).toBe('帅');
    expect(getPieceSymbol({ type: 'general', color: 'black' })).toBe('将');
    expect(getPieceSymbol({ type: 'soldier', color: 'red' })).toBe('兵');
    expect(getPieceSymbol({ type: 'soldier', color: 'black' })).toBe('卒');
    expect(getPieceSymbol({ type: 'chariot', color: 'red' })).toBe('車');
    expect(getPieceSymbol({ type: 'chariot', color: 'black' })).toBe('车');
    expect(getPieceSymbol({ type: 'cannon', color: 'red' })).toBe('砲');
    expect(getPieceSymbol({ type: 'cannon', color: 'black' })).toBe('炮');
    expect(getPieceSymbol({ type: 'horse', color: 'red' })).toBe('傌');
    expect(getPieceSymbol({ type: 'horse', color: 'black' })).toBe('马');
    expect(getPieceSymbol({ type: 'elephant', color: 'red' })).toBe('相');
    expect(getPieceSymbol({ type: 'elephant', color: 'black' })).toBe('象');
    expect(getPieceSymbol({ type: 'advisor', color: 'red' })).toBe('仕');
    expect(getPieceSymbol({ type: 'advisor', color: 'black' })).toBe('士');
    expect(getPieceSymbol(null)).toBe('');
  });

  it('flow 10 — findGeneralPosition locates generals correctly on initial board', () => {  // [EXPECTED: unconfirmed]
    const board = createInitialBoard();
    const redPos = findGeneralPosition(board, 'red');
    expect(redPos).not.toBeNull();
    expect(redPos!.row).toBeCloseTo(9, 10);
    expect(redPos!.col).toBeCloseTo(4, 10);

    const blackPos = findGeneralPosition(board, 'black');
    expect(blackPos).not.toBeNull();
    expect(blackPos!.row).toBeCloseTo(0, 10);
    expect(blackPos!.col).toBeCloseTo(4, 10);
  });

  it('flow 11 — neither general is in check at game start', () => {  // [EXPECTED: unconfirmed]
    const board = createInitialBoard();
    expect(isInCheck(board, 'red')).toBe(false);
    expect(isInCheck(board, 'black')).toBe(false);
  });

  it('flow 12 — module graph does not throw on sequential moves (smoke test)', () => {  // [EXPECTED: unconfirmed]
    const state = createInitialGameState();
    const redMoves = getAllLegalMoves(state.board, 'red');
    expect(redMoves.length).toBeGreaterThan(0);

    const firstMove = redMoves[0];
    const boardAfterRed = applyMove(state.board, firstMove);
    const statusAfterRed = getGameStatus(boardAfterRed, 'black');
    expect(['playing', 'checkmate_red_wins', 'checkmate_black_wins']).toContain(statusAfterRed);

    if (statusAfterRed === 'playing') {
      const blackMoves = getAllLegalMoves(boardAfterRed, 'black');
      expect(Array.isArray(blackMoves)).toBe(true);
    }
  });

  it('flow 13 — allLegalMoves returns Move[] with correct shape for initial board', () => {  // [EXPECTED: unconfirmed]
    const board = createInitialBoard();
    const moves = getAllLegalMoves(board, 'red');
    for (const move of moves.slice(0, 5)) {
      expect(move).toHaveProperty('from');
      expect(move).toHaveProperty('to');
      expect(move.from).toHaveProperty('row');
      expect(move.from).toHaveProperty('col');
      expect(move.to).toHaveProperty('row');
      expect(move.to).toHaveProperty('col');
      expect(move.from.row).toBeGreaterThanOrEqual(0);
      expect(move.from.row).toBeLessThanOrEqual(9);
      expect(move.from.col).toBeGreaterThanOrEqual(0);
      expect(move.from.col).toBeLessThanOrEqual(8);
      expect(move.to.row).toBeGreaterThanOrEqual(0);
      expect(move.to.row).toBeLessThanOrEqual(9);
      expect(move.to.col).toBeGreaterThanOrEqual(0);
      expect(move.to.col).toBeLessThanOrEqual(8);
    }
  });
});