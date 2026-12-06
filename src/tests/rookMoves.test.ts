// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { Board, Piece, Position } from '../types';
import { getRookMoves } from '../moves/rookMoves';

function emptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

function placePiece(board: Board, row: number, col: number, piece: Piece): void {
  board[row][col] = piece;
}

describe('getRookMoves', () => {
  let board: Board;

  beforeEach(() => {
    board = emptyBoard();
  });

  it('throws TypeError if board is not provided', () => {
    expect(() => getRookMoves(null as unknown as Board, { row: 0, col: 0 })).toThrow(TypeError);
  });

  it('throws TypeError if position is not provided', () => {
    expect(() => getRookMoves(board, null as unknown as Position)).toThrow(TypeError);
  });

  it('returns empty array when no rook is at the given position', () => {
    const moves = getRookMoves(board, { row: 4, col: 4 });
    expect(moves).toEqual([]);
  });

  it('returns all horizontal and vertical moves from center of empty board', () => {
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    const moves = getRookMoves(board, { row: 4, col: 4 });

    // From (4,4): 7 moves up, 4 moves down, 4 moves left, 3 moves right = 7+4+4+3... actually:
    // row direction: rows 0,1,2,3 (up) and rows 5,6,7 (down) = 7
    // col direction: cols 0,1,2,3 (left) and cols 5,6,7 (right) = 7
    // total = 14
    expect(moves.length).toBe(14);

    // Check all moves are on the same row or same column
    for (const move of moves) {
      expect(move.from).toEqual({ row: 4, col: 4 });
      const sameRow = move.to.row === 4;
      const sameCol = move.to.col === 4;
      expect(sameRow || sameCol).toBe(true);
    }
  });

  it('returns correct moves from corner (0,0)', () => {
    placePiece(board, 0, 0, { type: 'rook', color: 'white' });
    const moves = getRookMoves(board, { row: 0, col: 0 });

    // From (0,0): 7 moves along row 0 (cols 1-7) + 7 moves along col 0 (rows 1-7) = 14
    expect(moves.length).toBe(14);

    for (const move of moves) {
      expect(move.from).toEqual({ row: 0, col: 0 });
      const sameRow = move.to.row === 0;
      const sameCol = move.to.col === 0;
      expect(sameRow || sameCol).toBe(true);
      // Should not go out of bounds
      expect(move.to.row).toBeGreaterThanOrEqual(0);
      expect(move.to.row).toBeLessThanOrEqual(7);
      expect(move.to.col).toBeGreaterThanOrEqual(0);
      expect(move.to.col).toBeLessThanOrEqual(7);
    }
  });

  it('returns correct moves from corner (7,7)', () => {
    placePiece(board, 7, 7, { type: 'rook', color: 'white' });
    const moves = getRookMoves(board, { row: 7, col: 7 });

    expect(moves.length).toBe(14);
    for (const move of moves) {
      expect(move.from).toEqual({ row: 7, col: 7 });
    }
  });

  it('stops sliding when blocked by friendly piece (does not capture own piece)', () => {
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    placePiece(board, 4, 6, { type: 'pawn', color: 'white' }); // friendly blocker to the right

    const moves = getRookMoves(board, { row: 4, col: 4 });

    // Should not include col 6 or col 7 (blocked by friendly piece at col 6)
    const toSquares = moves.map(m => m.to);
    const rightMoves = toSquares.filter(s => s.row === 4 && s.col > 4);

    // Only col 5 should be reachable to the right
    expect(rightMoves.length).toBe(1);
    expect(rightMoves[0]).toEqual({ row: 4, col: 5 });

    // col 6 (friendly) must not be included
    const blockerSquare = toSquares.find(s => s.row === 4 && s.col === 6);
    expect(blockerSquare).toBeUndefined();
  });

  it('can capture enemy piece but does not slide past it', () => {
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    placePiece(board, 4, 6, { type: 'pawn', color: 'black' }); // enemy blocker to the right

    const moves = getRookMoves(board, { row: 4, col: 4 });

    const toSquares = moves.map(m => m.to);
    const rightMoves = toSquares.filter(s => s.row === 4 && s.col > 4);

    // Should reach col 5 and col 6 (capture), but not col 7
    expect(rightMoves.length).toBe(2);
    const captureMove = moves.find(m => m.to.row === 4 && m.to.col === 6);
    expect(captureMove).toBeDefined();
    if (captureMove) {
      expect(captureMove.capture).toBeDefined();
      expect(captureMove.capture?.type).toBe('pawn');
      expect(captureMove.capture?.color).toBe('black');
    }

    const pastBlocker = toSquares.find(s => s.row === 4 && s.col === 7);
    expect(pastBlocker).toBeUndefined();
  });

  it('stops sliding upward when blocked by friendly piece', () => {
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    placePiece(board, 2, 4, { type: 'bishop', color: 'white' }); // friendly blocker above

    const moves = getRookMoves(board, { row: 4, col: 4 });
    const toSquares = moves.map(m => m.to);

    // Upward (decreasing row): rows 3 reachable, row 2 blocked (friendly)
    const upMoves = toSquares.filter(s => s.col === 4 && s.row < 4);
    expect(upMoves.length).toBe(1);
    expect(upMoves[0]).toEqual({ row: 3, col: 4 });
  });

  it('can capture enemy piece above', () => {
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    placePiece(board, 2, 4, { type: 'bishop', color: 'black' }); // enemy blocker above

    const moves = getRookMoves(board, { row: 4, col: 4 });
    const toSquares = moves.map(m => m.to);

    // Upward: rows 3 and 2 (capture at row 2), not row 1 or 0
    const upMoves = toSquares.filter(s => s.col === 4 && s.row < 4);
    expect(upMoves.length).toBe(2);

    const captureMove = moves.find(m => m.to.row === 2 && m.to.col === 4);
    expect(captureMove).toBeDefined();
    expect(captureMove?.capture?.color).toBe('black');

    const pastCapture = toSquares.find(s => s.col === 4 && s.row < 2);
    expect(pastCapture).toBeUndefined();
  });

  it('stops sliding downward when blocked by friendly piece', () => {
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    placePiece(board, 6, 4, { type: 'knight', color: 'white' }); // friendly blocker below

    const moves = getRookMoves(board, { row: 4, col: 4 });
    const toSquares = moves.map(m => m.to);

    // Downward (increasing row): row 5 reachable, row 6 blocked (friendly)
    const downMoves = toSquares.filter(s => s.col === 4 && s.row > 4);
    expect(downMoves.length).toBe(1);
    expect(downMoves[0]).toEqual({ row: 5, col: 4 });
  });

  it('stops sliding leftward when blocked by enemy piece (captures it, no further)', () => {
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    placePiece(board, 4, 2, { type: 'queen', color: 'black' }); // enemy blocker to the left

    const moves = getRookMoves(board, { row: 4, col: 4 });
    const toSquares = moves.map(m => m.to);

    // Leftward: cols 3 and 2 (capture), not col 1 or 0
    const leftMoves = toSquares.filter(s => s.row === 4 && s.col < 4);
    expect(leftMoves.length).toBe(2);

    const captureMove = moves.find(m => m.to.row === 4 && m.to.col === 2);
    expect(captureMove?.capture?.color).toBe('black');

    const pastCapture = toSquares.find(s => s.row === 4 && s.col < 2);
    expect(pastCapture).toBeUndefined();
  });

  it('is completely blocked in all directions by friendly pieces', () => {
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    placePiece(board, 3, 4, { type: 'pawn', color: 'white' }); // above
    placePiece(board, 5, 4, { type: 'pawn', color: 'white' }); // below
    placePiece(board, 4, 3, { type: 'pawn', color: 'white' }); // left
    placePiece(board, 4, 5, { type: 'pawn', color: 'white' }); // right

    const moves = getRookMoves(board, { row: 4, col: 4 });
    expect(moves.length).toBe(0);
  });

  it('can capture in all 4 directions when surrounded by enemy pieces', () => {
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    placePiece(board, 3, 4, { type: 'pawn', color: 'black' }); // above
    placePiece(board, 5, 4, { type: 'pawn', color: 'black' }); // below
    placePiece(board, 4, 3, { type: 'pawn', color: 'black' }); // left
    placePiece(board, 4, 5, { type: 'pawn', color: 'black' }); // right

    const moves = getRookMoves(board, { row: 4, col: 4 });
    expect(moves.length).toBe(4);

    for (const move of moves) {
      expect(move.capture).toBeDefined();
      expect(move.capture?.color).toBe('black');
    }
  });

  it('move from field contains the rook position', () => {
    placePiece(board, 3, 2, { type: 'rook', color: 'black' });
    const moves = getRookMoves(board, { row: 3, col: 2 });
    for (const move of moves) {
      expect(move.from).toEqual({ row: 3, col: 2 });
    }
  });

  it('all move destinations are within board bounds', () => {
    placePiece(board, 0, 0, { type: 'rook', color: 'white' });
    const moves = getRookMoves(board, { row: 0, col: 0 });
    for (const move of moves) {
      expect(move.to.row).toBeGreaterThanOrEqual(0);
      expect(move.to.row).toBeLessThanOrEqual(7);
      expect(move.to.col).toBeGreaterThanOrEqual(0);
      expect(move.to.col).toBeLessThanOrEqual(7);
    }
  });

  it('black rook sliding on empty board has 14 moves from center', () => {
    placePiece(board, 3, 3, { type: 'rook', color: 'black' });
    const moves = getRookMoves(board, { row: 3, col: 3 });
    expect(moves.length).toBe(14);
  });

  it('black rook does not capture own black pieces', () => {
    placePiece(board, 3, 3, { type: 'rook', color: 'black' });
    placePiece(board, 3, 5, { type: 'pawn', color: 'black' }); // friendly

    const moves = getRookMoves(board, { row: 3, col: 3 });
    const toSquares = moves.map(m => m.to);

    // col 5 (friendly black) must not be a destination
    const friendlySquare = toSquares.find(s => s.row === 3 && s.col === 5);
    expect(friendlySquare).toBeUndefined();
  });

  it('black rook can capture white pieces', () => {
    placePiece(board, 3, 3, { type: 'rook', color: 'black' });
    placePiece(board, 3, 5, { type: 'knight', color: 'white' }); // enemy

    const moves = getRookMoves(board, { row: 3, col: 3 });
    const captureMove = moves.find(m => m.to.row === 3 && m.to.col === 5);
    expect(captureMove).toBeDefined();
    expect(captureMove?.capture?.color).toBe('white');
  });

  it('rook at edge of board slides correctly', () => {
    placePiece(board, 0, 4, { type: 'rook', color: 'white' });
    const moves = getRookMoves(board, { row: 0, col: 4 });

    // Along row 0: cols 0-3 (left, 4 squares) and cols 5-7 (right, 3 squares) = 7
    // Along col 4: rows 1-7 (down, 7 squares) = 7
    // Total = 14
    expect(moves.length).toBe(14);

    // No moves should go to row < 0
    const invalidMoves = moves.filter(m => m.to.row < 0);
    expect(invalidMoves.length).toBe(0);
  });

  it('rook with multiple blockers in one direction only reaches first blocker', () => {
    placePiece(board, 4, 0, { type: 'rook', color: 'white' });
    placePiece(board, 4, 3, { type: 'pawn', color: 'black' }); // first blocker (enemy)
    placePiece(board, 4, 5, { type: 'pawn', color: 'black' }); // second blocker (enemy, farther)

    const moves = getRookMoves(board, { row: 4, col: 0 });
    const toSquares = moves.map(m => m.to);
    const rightMoves = toSquares.filter(s => s.row === 4 && s.col > 0);

    // Should reach cols 1, 2, 3 (capture) but NOT cols 4, 5, 6, 7
    expect(rightMoves.length).toBe(3);
    expect(toSquares.find(s => s.row === 4 && s.col === 3)).toBeDefined(); // capture
    expect(toSquares.find(s => s.row === 4 && s.col === 4)).toBeUndefined(); // blocked
    expect(toSquares.find(s => s.row === 4 && s.col === 5)).toBeUndefined(); // blocked
  });

  it('move objects have correct structure', () => {
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    const moves = getRookMoves(board, { row: 4, col: 4 });

    for (const move of moves) {
      expect(move).toHaveProperty('from');
      expect(move).toHaveProperty('to');
      expect(move.from).toHaveProperty('row');
      expect(move.from).toHaveProperty('col');
      expect(move.to).toHaveProperty('row');
      expect(move.to).toHaveProperty('col');
    }
  });

  it('non-capture moves have null or undefined capture field', () => {
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    const moves = getRookMoves(board, { row: 4, col: 4 });

    for (const move of moves) {
      // All squares empty, no captures
      expect(move.capture == null).toBe(true);
    }
  });

  it('rook at (7, 0) has 14 possible moves on empty board', () => {
    placePiece(board, 7, 0, { type: 'rook', color: 'white' });
    const moves = getRookMoves(board, { row: 7, col: 0 });
    expect(moves.length).toBe(14);
  });

  it('two rooks of same color do not capture each other', () => {
    placePiece(board, 0, 0, { type: 'rook', color: 'white' });
    placePiece(board, 0, 7, { type: 'rook', color: 'white' });

    const moves = getRookMoves(board, { row: 0, col: 0 });
    const toSquares = moves.map(m => m.to);

    // The rook at (0,0) can slide right to cols 1-6 but not 7 (friendly)
    const rightMoves = toSquares.filter(s => s.row === 0);
    expect(rightMoves.length).toBe(6);

    const friendlySquare = toSquares.find(s => s.row === 0 && s.col === 7);
    expect(friendlySquare).toBeUndefined();
  });
});