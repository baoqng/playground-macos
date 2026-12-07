// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { Piece, Position } from '../types';
import { getBishopMoves } from '../moves/bishopMoves';

function emptyBoard(): (Piece | null)[][] {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

describe('getBishopMoves', () => {
  it('returns all diagonal moves from the center of an empty board', () => {
    const board = emptyBoard();
    const position: Position = { row: 3, col: 3 };
    board[3][3] = { type: 'bishop', color: 'white' };

    let moves: ReturnType<typeof getBishopMoves>;
    try {
      moves = getBishopMoves(board, position);
    } catch (err) {
      throw new Error(`getBishopMoves threw unexpectedly: ${err}`);
    }

    // From (3,3) on empty board, bishop can reach all four diagonal directions
    // Up-left: (2,2),(1,1),(0,0)
    // Up-right: (2,4),(1,5),(0,6)
    // Down-left: (4,2),(5,1),(6,0)
    // Down-right: (4,4),(5,5),(6,6),(7,7)
    const expectedTargets: Position[] = [
      { row: 2, col: 2 }, { row: 1, col: 1 }, { row: 0, col: 0 },
      { row: 2, col: 4 }, { row: 1, col: 5 }, { row: 0, col: 6 },
      { row: 4, col: 2 }, { row: 5, col: 1 }, { row: 6, col: 0 },
      { row: 4, col: 4 }, { row: 5, col: 5 }, { row: 6, col: 6 }, { row: 7, col: 7 },
    ];

    expect(moves).toBeDefined();
    expect(Array.isArray(moves)).toBe(true);
    expect(moves.length).toBe(expectedTargets.length);

    for (const target of expectedTargets) {
      const found = moves.some(
        (m) => m.to.row === target.row && m.to.col === target.col
      );
      expect(found, `Expected move to (${target.row},${target.col}) to be present`).toBe(true);
    }

    // All moves must originate from the bishop's position
    for (const move of moves) {
      expect(move.from.row).toBe(position.row);
      expect(move.from.col).toBe(position.col);
    }
  });

  it('stops at board edges (corner position)', () => {
    const board = emptyBoard();
    const position: Position = { row: 0, col: 0 };
    board[0][0] = { type: 'bishop', color: 'white' };

    let moves: ReturnType<typeof getBishopMoves>;
    try {
      moves = getBishopMoves(board, position);
    } catch (err) {
      throw new Error(`getBishopMoves threw unexpectedly: ${err}`);
    }

    // From corner (0,0), only one diagonal direction: down-right
    const expectedTargets: Position[] = [
      { row: 1, col: 1 },
      { row: 2, col: 2 },
      { row: 3, col: 3 },
      { row: 4, col: 4 },
      { row: 5, col: 5 },
      { row: 6, col: 6 },
      { row: 7, col: 7 },
    ];

    expect(moves).toBeDefined();
    expect(moves.length).toBe(expectedTargets.length);

    for (const target of expectedTargets) {
      const found = moves.some(
        (m) => m.to.row === target.row && m.to.col === target.col
      );
      expect(found, `Expected move to (${target.row},${target.col})`).toBe(true);
    }
  });

  it('stops at another corner (top-right)', () => {
    const board = emptyBoard();
    const position: Position = { row: 0, col: 7 };
    board[0][7] = { type: 'bishop', color: 'white' };

    let moves: ReturnType<typeof getBishopMoves>;
    try {
      moves = getBishopMoves(board, position);
    } catch (err) {
      throw new Error(`getBishopMoves threw unexpectedly: ${err}`);
    }

    // From (0,7) only down-left diagonal is possible
    const expectedTargets: Position[] = [
      { row: 1, col: 6 },
      { row: 2, col: 5 },
      { row: 3, col: 4 },
      { row: 4, col: 3 },
      { row: 5, col: 2 },
      { row: 6, col: 1 },
      { row: 7, col: 0 },
    ];

    expect(moves.length).toBe(expectedTargets.length);
    for (const target of expectedTargets) {
      const found = moves.some(
        (m) => m.to.row === target.row && m.to.col === target.col
      );
      expect(found, `Expected move to (${target.row},${target.col})`).toBe(true);
    }
  });

  it('is blocked by a friendly piece — cannot capture or pass through', () => {
    const board = emptyBoard();
    const position: Position = { row: 4, col: 4 };
    board[4][4] = { type: 'bishop', color: 'white' };

    // Place a friendly piece blocking the up-left diagonal at (2,2)
    board[2][2] = { type: 'pawn', color: 'white' };

    let moves: ReturnType<typeof getBishopMoves>;
    try {
      moves = getBishopMoves(board, position);
    } catch (err) {
      throw new Error(`getBishopMoves threw unexpectedly: ${err}`);
    }

    // Should NOT include (2,2) or (1,1) or (0,0) — blocked by friendly at (2,2)
    // But (3,3) is still reachable (before the blocker)
    const shouldBePresent: Position[] = [{ row: 3, col: 3 }];
    const shouldBeAbsent: Position[] = [
      { row: 2, col: 2 },
      { row: 1, col: 1 },
      { row: 0, col: 0 },
    ];

    for (const target of shouldBePresent) {
      const found = moves.some(
        (m) => m.to.row === target.row && m.to.col === target.col
      );
      expect(found, `Expected move to (${target.row},${target.col}) to be present`).toBe(true);
    }

    for (const target of shouldBeAbsent) {
      const found = moves.some(
        (m) => m.to.row === target.row && m.to.col === target.col
      );
      expect(found, `Expected move to (${target.row},${target.col}) to be absent`).toBe(false);
    }
  });

  it('can capture an enemy piece but not move past it', () => {
    const board = emptyBoard();
    const position: Position = { row: 4, col: 4 };
    board[4][4] = { type: 'bishop', color: 'white' };

    // Place an enemy piece on the up-left diagonal at (2,2)
    board[2][2] = { type: 'pawn', color: 'black' };

    let moves: ReturnType<typeof getBishopMoves>;
    try {
      moves = getBishopMoves(board, position);
    } catch (err) {
      throw new Error(`getBishopMoves threw unexpectedly: ${err}`);
    }

    // Should include (3,3) and (2,2) [capture], but NOT (1,1) or (0,0)
    const shouldBePresent: Position[] = [
      { row: 3, col: 3 },
      { row: 2, col: 2 }, // capture
    ];
    const shouldBeAbsent: Position[] = [
      { row: 1, col: 1 },
      { row: 0, col: 0 },
    ];

    for (const target of shouldBePresent) {
      const found = moves.some(
        (m) => m.to.row === target.row && m.to.col === target.col
      );
      expect(found, `Expected move to (${target.row},${target.col}) to be present`).toBe(true);
    }

    for (const target of shouldBeAbsent) {
      const found = moves.some(
        (m) => m.to.row === target.row && m.to.col === target.col
      );
      expect(found, `Expected move to (${target.row},${target.col}) to be absent`).toBe(false);
    }
  });

  it('is completely blocked in all directions by friendly pieces adjacent', () => {
    const board = emptyBoard();
    const position: Position = { row: 3, col: 3 };
    board[3][3] = { type: 'bishop', color: 'white' };

    // Block all four adjacent diagonals
    board[2][2] = { type: 'pawn', color: 'white' };
    board[2][4] = { type: 'pawn', color: 'white' };
    board[4][2] = { type: 'pawn', color: 'white' };
    board[4][4] = { type: 'pawn', color: 'white' };

    let moves: ReturnType<typeof getBishopMoves>;
    try {
      moves = getBishopMoves(board, position);
    } catch (err) {
      throw new Error(`getBishopMoves threw unexpectedly: ${err}`);
    }

    expect(moves).toBeDefined();
    expect(moves.length).toBe(0);
  });

  it('can capture enemy pieces in all four diagonal directions', () => {
    const board = emptyBoard();
    const position: Position = { row: 3, col: 3 };
    board[3][3] = { type: 'bishop', color: 'white' };

    // Place enemy pieces adjacent in all four diagonal directions
    board[2][2] = { type: 'pawn', color: 'black' };
    board[2][4] = { type: 'pawn', color: 'black' };
    board[4][2] = { type: 'pawn', color: 'black' };
    board[4][4] = { type: 'pawn', color: 'black' };

    let moves: ReturnType<typeof getBishopMoves>;
    try {
      moves = getBishopMoves(board, position);
    } catch (err) {
      throw new Error(`getBishopMoves threw unexpectedly: ${err}`);
    }

    // Should capture all four adjacent enemy pieces and nothing beyond
    const captureTargets: Position[] = [
      { row: 2, col: 2 },
      { row: 2, col: 4 },
      { row: 4, col: 2 },
      { row: 4, col: 4 },
    ];

    expect(moves.length).toBe(captureTargets.length);

    for (const target of captureTargets) {
      const found = moves.some(
        (m) => m.to.row === target.row && m.to.col === target.col
      );
      expect(found, `Expected capture at (${target.row},${target.col})`).toBe(true);
    }
  });

  it('black bishop moves diagonally the same as white', () => {
    const board = emptyBoard();
    const position: Position = { row: 7, col: 7 };
    board[7][7] = { type: 'bishop', color: 'black' };

    let moves: ReturnType<typeof getBishopMoves>;
    try {
      moves = getBishopMoves(board, position);
    } catch (err) {
      throw new Error(`getBishopMoves threw unexpectedly: ${err}`);
    }

    // From (7,7) only the up-left diagonal is valid
    const expectedTargets: Position[] = [
      { row: 6, col: 6 },
      { row: 5, col: 5 },
      { row: 4, col: 4 },
      { row: 3, col: 3 },
      { row: 2, col: 2 },
      { row: 1, col: 1 },
      { row: 0, col: 0 },
    ];

    expect(moves.length).toBe(expectedTargets.length);

    for (const target of expectedTargets) {
      const found = moves.some(
        (m) => m.to.row === target.row && m.to.col === target.col
      );
      expect(found, `Expected move to (${target.row},${target.col})`).toBe(true);
    }
  });

  it('move objects have correct from and to positions', () => {
    const board = emptyBoard();
    const position: Position = { row: 5, col: 2 };
    board[5][2] = { type: 'bishop', color: 'white' };

    let moves: ReturnType<typeof getBishopMoves>;
    try {
      moves = getBishopMoves(board, position);
    } catch (err) {
      throw new Error(`getBishopMoves threw unexpectedly: ${err}`);
    }

    expect(moves.length).toBeGreaterThan(0);

    for (const move of moves) {
      // from must match the bishop's position
      expect(move.from.row).toBe(5);
      expect(move.from.col).toBe(2);

      // to must be within board bounds
      expect(move.to.row).toBeGreaterThanOrEqual(0);
      expect(move.to.row).toBeLessThanOrEqual(7);
      expect(move.to.col).toBeGreaterThanOrEqual(0);
      expect(move.to.col).toBeLessThanOrEqual(7);

      // must be a true diagonal (|dr| === |dc| and both > 0)
      const dr = Math.abs(move.to.row - move.from.row);
      const dc = Math.abs(move.to.col - move.from.col);
      expect(dr).toBe(dc);
      expect(dr).toBeGreaterThan(0);
    }
  });

  it('handles multiple blockers in the same diagonal direction', () => {
    const board = emptyBoard();
    const position: Position = { row: 0, col: 0 };
    board[0][0] = { type: 'bishop', color: 'white' };

    // Place a friendly piece at (3,3) blocking further movement
    board[3][3] = { type: 'rook', color: 'white' };

    let moves: ReturnType<typeof getBishopMoves>;
    try {
      moves = getBishopMoves(board, position);
    } catch (err) {
      throw new Error(`getBishopMoves threw unexpectedly: ${err}`);
    }

    // Can reach (1,1) and (2,2) but not (3,3) or beyond
    const shouldBePresent: Position[] = [
      { row: 1, col: 1 },
      { row: 2, col: 2 },
    ];
    const shouldBeAbsent: Position[] = [
      { row: 3, col: 3 },
      { row: 4, col: 4 },
      { row: 5, col: 5 },
    ];

    for (const target of shouldBePresent) {
      const found = moves.some(
        (m) => m.to.row === target.row && m.to.col === target.col
      );
      expect(found, `Expected (${target.row},${target.col}) present`).toBe(true);
    }

    for (const target of shouldBeAbsent) {
      const found = moves.some(
        (m) => m.to.row === target.row && m.to.col === target.col
      );
      expect(found, `Expected (${target.row},${target.col}) absent`).toBe(false);
    }
  });
});