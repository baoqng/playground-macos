// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { Piece, Position } from '../types';
import { getKnightMoves } from '../moves/knightMoves';

function emptyBoard(): (Piece | null)[][] {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

describe('getKnightMoves', () => {
  it('returns all 8 L-shaped moves from the center of an empty board', () => {
    const board = emptyBoard();
    const position: Position = { row: 4, col: 4 };
    board[4][4] = { type: 'knight', color: 'white' };

    let moves: ReturnType<typeof getKnightMoves>;
    try {
      moves = getKnightMoves(board, position);
    } catch (err) {
      throw new Error(`getKnightMoves threw unexpectedly: ${err}`);
    }

    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    const expected = [
      { row: 2, col: 3 },
      { row: 2, col: 5 },
      { row: 3, col: 2 },
      { row: 3, col: 6 },
      { row: 5, col: 2 },
      { row: 5, col: 6 },
      { row: 6, col: 3 },
      { row: 6, col: 5 },
    ];

    expect(destinations.length).toBe(8);
    for (const exp of expected) {
      expect(destinations).toContainEqual(exp);
    }
  });

  it('returns only 2 moves from a corner (0,0)', () => {
    const board = emptyBoard();
    const position: Position = { row: 0, col: 0 };
    board[0][0] = { type: 'knight', color: 'white' };

    let moves: ReturnType<typeof getKnightMoves>;
    try {
      moves = getKnightMoves(board, position);
    } catch (err) {
      throw new Error(`getKnightMoves threw unexpectedly: ${err}`);
    }

    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    expect(destinations.length).toBe(2);
    expect(destinations).toContainEqual({ row: 1, col: 2 });
    expect(destinations).toContainEqual({ row: 2, col: 1 });
  });

  it('returns only 3 moves from corner (0,1)', () => {
    const board = emptyBoard();
    const position: Position = { row: 0, col: 1 };
    board[0][1] = { type: 'knight', color: 'white' };

    let moves: ReturnType<typeof getKnightMoves>;
    try {
      moves = getKnightMoves(board, position);
    } catch (err) {
      throw new Error(`getKnightMoves threw unexpectedly: ${err}`);
    }

    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    expect(destinations.length).toBe(3);
    expect(destinations).toContainEqual({ row: 1, col: 3 });
    expect(destinations).toContainEqual({ row: 2, col: 0 });
    expect(destinations).toContainEqual({ row: 2, col: 2 });
  });

  it('excludes squares occupied by friendly pieces', () => {
    const board = emptyBoard();
    const position: Position = { row: 4, col: 4 };
    board[4][4] = { type: 'knight', color: 'white' };

    // Place friendly pieces on two possible destinations
    board[2][3] = { type: 'pawn', color: 'white' };
    board[6][5] = { type: 'rook', color: 'white' };

    let moves: ReturnType<typeof getKnightMoves>;
    try {
      moves = getKnightMoves(board, position);
    } catch (err) {
      throw new Error(`getKnightMoves threw unexpectedly: ${err}`);
    }

    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    expect(destinations).not.toContainEqual({ row: 2, col: 3 });
    expect(destinations).not.toContainEqual({ row: 6, col: 5 });
    expect(destinations.length).toBe(6);
  });

  it('allows capturing enemy pieces', () => {
    const board = emptyBoard();
    const position: Position = { row: 4, col: 4 };
    board[4][4] = { type: 'knight', color: 'white' };

    // Place enemy pieces on two possible destinations
    board[2][3] = { type: 'pawn', color: 'black' };
    board[6][5] = { type: 'rook', color: 'black' };

    let moves: ReturnType<typeof getKnightMoves>;
    try {
      moves = getKnightMoves(board, position);
    } catch (err) {
      throw new Error(`getKnightMoves threw unexpectedly: ${err}`);
    }

    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    expect(destinations).toContainEqual({ row: 2, col: 3 });
    expect(destinations).toContainEqual({ row: 6, col: 5 });
    expect(destinations.length).toBe(8);
  });

  it('returns moves with correct from position', () => {
    const board = emptyBoard();
    const position: Position = { row: 3, col: 3 };
    board[3][3] = { type: 'knight', color: 'black' };

    let moves: ReturnType<typeof getKnightMoves>;
    try {
      moves = getKnightMoves(board, position);
    } catch (err) {
      throw new Error(`getKnightMoves threw unexpectedly: ${err}`);
    }

    for (const move of moves) {
      expect(move.from).toEqual({ row: 3, col: 3 });
    }
  });

  it('black knight also excludes friendly black pieces', () => {
    const board = emptyBoard();
    const position: Position = { row: 4, col: 4 };
    board[4][4] = { type: 'knight', color: 'black' };

    board[2][3] = { type: 'pawn', color: 'black' };
    board[3][2] = { type: 'bishop', color: 'black' };

    let moves: ReturnType<typeof getKnightMoves>;
    try {
      moves = getKnightMoves(board, position);
    } catch (err) {
      throw new Error(`getKnightMoves threw unexpectedly: ${err}`);
    }

    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    expect(destinations).not.toContainEqual({ row: 2, col: 3 });
    expect(destinations).not.toContainEqual({ row: 3, col: 2 });
    expect(destinations.length).toBe(6);
  });

  it('black knight can capture white pieces', () => {
    const board = emptyBoard();
    const position: Position = { row: 4, col: 4 };
    board[4][4] = { type: 'knight', color: 'black' };

    board[2][3] = { type: 'pawn', color: 'white' };

    let moves: ReturnType<typeof getKnightMoves>;
    try {
      moves = getKnightMoves(board, position);
    } catch (err) {
      throw new Error(`getKnightMoves threw unexpectedly: ${err}`);
    }

    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    expect(destinations).toContainEqual({ row: 2, col: 3 });
  });

  it('returns no moves when all destinations are blocked by friendly pieces', () => {
    const board = emptyBoard();
    const position: Position = { row: 0, col: 0 };
    board[0][0] = { type: 'knight', color: 'white' };
    // Block both possible moves from corner (0,0)
    board[1][2] = { type: 'pawn', color: 'white' };
    board[2][1] = { type: 'pawn', color: 'white' };

    let moves: ReturnType<typeof getKnightMoves>;
    try {
      moves = getKnightMoves(board, position);
    } catch (err) {
      throw new Error(`getKnightMoves threw unexpectedly: ${err}`);
    }

    expect(moves.length).toBe(0);
  });

  it('move objects do not include isCastling or isEnPassant flags', () => {
    const board = emptyBoard();
    const position: Position = { row: 4, col: 4 };
    board[4][4] = { type: 'knight', color: 'white' };

    let moves: ReturnType<typeof getKnightMoves>;
    try {
      moves = getKnightMoves(board, position);
    } catch (err) {
      throw new Error(`getKnightMoves threw unexpectedly: ${err}`);
    }

    for (const move of moves) {
      expect(move.isCastling).toBeFalsy();
      expect(move.isEnPassant).toBeFalsy();
    }
  });

  it('all destination squares are within board bounds', () => {
    const board = emptyBoard();
    const position: Position = { row: 7, col: 7 };
    board[7][7] = { type: 'knight', color: 'white' };

    let moves: ReturnType<typeof getKnightMoves>;
    try {
      moves = getKnightMoves(board, position);
    } catch (err) {
      throw new Error(`getKnightMoves threw unexpectedly: ${err}`);
    }

    for (const move of moves) {
      expect(move.to.row).toBeGreaterThanOrEqual(0);
      expect(move.to.row).toBeLessThanOrEqual(7);
      expect(move.to.col).toBeGreaterThanOrEqual(0);
      expect(move.to.col).toBeLessThanOrEqual(7);
    }

    expect(moves.length).toBe(2);
  });
});