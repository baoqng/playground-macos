// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { Board, Piece, Position } from '../types';
import { getKnightMoves } from '../moves/knightMoves';

function emptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

function placePiece(board: Board, row: number, col: number, piece: Piece): void {
  board[row][col] = piece;
}

describe('getKnightMoves', () => {
  let board: Board;

  beforeEach(() => {
    board = emptyBoard();
  });

  it('returns all 8 L-shaped moves for a knight in the center of the board', () => {
    placePiece(board, 4, 4, { type: 'knight', color: 'white' });
    const position: Position = { row: 4, col: 4 };
    const moves = getKnightMoves(board, position);

    expect(moves).toBeDefined();
    expect(Array.isArray(moves)).toBe(true);

    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    const expectedDestinations = [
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
    for (const expected of expectedDestinations) {
      expect(destinations).toContainEqual(expected);
    }
  });

  it('returns only 2 moves for a knight in the corner (0,0)', () => {
    placePiece(board, 0, 0, { type: 'knight', color: 'white' });
    const position: Position = { row: 0, col: 0 };
    const moves = getKnightMoves(board, position);

    expect(moves).toBeDefined();
    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    expect(destinations.length).toBe(2);
    expect(destinations).toContainEqual({ row: 1, col: 2 });
    expect(destinations).toContainEqual({ row: 2, col: 1 });
  });

  it('returns only 2 moves for a knight in the corner (7,7)', () => {
    placePiece(board, 7, 7, { type: 'knight', color: 'white' });
    const position: Position = { row: 7, col: 7 };
    const moves = getKnightMoves(board, position);

    expect(moves).toBeDefined();
    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    expect(destinations.length).toBe(2);
    expect(destinations).toContainEqual({ row: 5, col: 6 });
    expect(destinations).toContainEqual({ row: 6, col: 5 });
  });

  it('returns only 2 moves for a knight in the corner (0,7)', () => {
    placePiece(board, 0, 7, { type: 'knight', color: 'white' });
    const position: Position = { row: 0, col: 7 };
    const moves = getKnightMoves(board, position);

    expect(moves).toBeDefined();
    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    expect(destinations.length).toBe(2);
    expect(destinations).toContainEqual({ row: 1, col: 5 });
    expect(destinations).toContainEqual({ row: 2, col: 6 });
  });

  it('returns only 2 moves for a knight in the corner (7,0)', () => {
    placePiece(board, 7, 0, { type: 'knight', color: 'white' });
    const position: Position = { row: 7, col: 0 };
    const moves = getKnightMoves(board, position);

    expect(moves).toBeDefined();
    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    expect(destinations.length).toBe(2);
    expect(destinations).toContainEqual({ row: 5, col: 1 });
    expect(destinations).toContainEqual({ row: 6, col: 2 });
  });

  it('returns 3 moves for a knight at (0,1) near edge', () => {
    placePiece(board, 0, 1, { type: 'knight', color: 'white' });
    const position: Position = { row: 0, col: 1 };
    const moves = getKnightMoves(board, position);

    expect(moves).toBeDefined();
    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    expect(destinations.length).toBe(3);
    expect(destinations).toContainEqual({ row: 1, col: 3 });
    expect(destinations).toContainEqual({ row: 2, col: 0 });
    expect(destinations).toContainEqual({ row: 2, col: 2 });
  });

  it('skips squares occupied by friendly pieces', () => {
    placePiece(board, 4, 4, { type: 'knight', color: 'white' });
    // Block some destinations with friendly pieces
    placePiece(board, 2, 3, { type: 'pawn', color: 'white' });
    placePiece(board, 2, 5, { type: 'pawn', color: 'white' });

    const position: Position = { row: 4, col: 4 };
    const moves = getKnightMoves(board, position);

    expect(moves).toBeDefined();
    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    // Should have 6 moves (8 - 2 blocked by friendly)
    expect(destinations.length).toBe(6);
    expect(destinations).not.toContainEqual({ row: 2, col: 3 });
    expect(destinations).not.toContainEqual({ row: 2, col: 5 });
  });

  it('allows capturing enemy pieces', () => {
    placePiece(board, 4, 4, { type: 'knight', color: 'white' });
    // Place enemy pieces at some destinations
    placePiece(board, 2, 3, { type: 'pawn', color: 'black' });
    placePiece(board, 6, 5, { type: 'rook', color: 'black' });

    const position: Position = { row: 4, col: 4 };
    const moves = getKnightMoves(board, position);

    expect(moves).toBeDefined();
    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    // All 8 moves should still be available (enemy pieces can be captured)
    expect(destinations.length).toBe(8);
    expect(destinations).toContainEqual({ row: 2, col: 3 });
    expect(destinations).toContainEqual({ row: 6, col: 5 });
  });

  it('marks captures with the captured piece', () => {
    placePiece(board, 4, 4, { type: 'knight', color: 'white' });
    const enemyPawn: Piece = { type: 'pawn', color: 'black' };
    placePiece(board, 2, 3, enemyPawn);

    const position: Position = { row: 4, col: 4 };
    const moves = getKnightMoves(board, position);

    expect(moves).toBeDefined();
    const captureMove = moves.find(m => m.to.row === 2 && m.to.col === 3);
    expect(captureMove).toBeDefined();

    if (captureMove === undefined) throw new Error('captureMove should not be undefined');
    expect(captureMove.capture).toBeDefined();
    expect(captureMove.capture).not.toBeNull();
    if (captureMove.capture == null) throw new Error('capture should not be null');
    expect(captureMove.capture.type).toBe('pawn');
    expect(captureMove.capture.color).toBe('black');
  });

  it('sets from position correctly in returned moves', () => {
    placePiece(board, 3, 3, { type: 'knight', color: 'black' });
    const position: Position = { row: 3, col: 3 };
    const moves = getKnightMoves(board, position);

    expect(moves).toBeDefined();
    for (const move of moves) {
      expect(move.from.row).toBe(3);
      expect(move.from.col).toBe(3);
    }
  });

  it('returns 4 moves for a knight on the edge at (0,4)', () => {
    placePiece(board, 0, 4, { type: 'knight', color: 'white' });
    const position: Position = { row: 0, col: 4 };
    const moves = getKnightMoves(board, position);

    expect(moves).toBeDefined();
    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    expect(destinations.length).toBe(4);
    expect(destinations).toContainEqual({ row: 1, col: 2 });
    expect(destinations).toContainEqual({ row: 1, col: 6 });
    expect(destinations).toContainEqual({ row: 2, col: 3 });
    expect(destinations).toContainEqual({ row: 2, col: 5 });
  });

  it('skips all 8 destinations if all occupied by friendly pieces', () => {
    placePiece(board, 4, 4, { type: 'knight', color: 'white' });
    const friendlyOffsets = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    for (const [dr, dc] of friendlyOffsets) {
      placePiece(board, 4 + dr, 4 + dc, { type: 'pawn', color: 'white' });
    }

    const position: Position = { row: 4, col: 4 };
    const moves = getKnightMoves(board, position);

    expect(moves).toBeDefined();
    expect(moves.length).toBe(0);
  });

  it('returns moves without capture field or with null capture for empty squares', () => {
    placePiece(board, 4, 4, { type: 'knight', color: 'white' });
    const position: Position = { row: 4, col: 4 };
    const moves = getKnightMoves(board, position);

    expect(moves).toBeDefined();
    for (const move of moves) {
      // capture should be absent or null/undefined for empty squares
      const captureValue = move.capture;
      expect(captureValue == null || captureValue === undefined).toBe(true);
    }
  });

  it('handles black knight moves the same way', () => {
    placePiece(board, 4, 4, { type: 'knight', color: 'black' });
    // Friendly black pieces blocking some squares
    placePiece(board, 3, 2, { type: 'pawn', color: 'black' });
    // Enemy white piece at another square
    placePiece(board, 5, 2, { type: 'pawn', color: 'white' });

    const position: Position = { row: 4, col: 4 };
    const moves = getKnightMoves(board, position);

    expect(moves).toBeDefined();
    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    // (3,2) blocked by friendly, should not appear
    expect(destinations).not.toContainEqual({ row: 3, col: 2 });
    // (5,2) has enemy, should appear
    expect(destinations).toContainEqual({ row: 5, col: 2 });

    // 7 moves total (8 - 1 blocked by friendly)
    expect(destinations.length).toBe(7);
  });

  it('does not return moves off the board', () => {
    placePiece(board, 1, 1, { type: 'knight', color: 'white' });
    const position: Position = { row: 1, col: 1 };
    const moves = getKnightMoves(board, position);

    expect(moves).toBeDefined();
    for (const move of moves) {
      expect(move.to.row).toBeGreaterThanOrEqual(0);
      expect(move.to.row).toBeLessThanOrEqual(7);
      expect(move.to.col).toBeGreaterThanOrEqual(0);
      expect(move.to.col).toBeLessThanOrEqual(7);
    }
  });

  it('returns exactly 4 moves for a knight at (1,1)', () => {
    placePiece(board, 1, 1, { type: 'knight', color: 'white' });
    const position: Position = { row: 1, col: 1 };
    const moves = getKnightMoves(board, position);

    expect(moves).toBeDefined();
    const destinations = moves.map(m => ({ row: m.to.row, col: m.to.col }));

    expect(destinations.length).toBe(4);
    expect(destinations).toContainEqual({ row: 0, col: 3 });
    expect(destinations).toContainEqual({ row: 2, col: 3 });
    expect(destinations).toContainEqual({ row: 3, col: 0 });
    expect(destinations).toContainEqual({ row: 3, col: 2 });
  });
});