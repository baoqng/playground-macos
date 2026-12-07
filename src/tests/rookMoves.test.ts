// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { Piece, Position } from '../types';
import { getRookMoves } from '../moves/rookMoves';

function emptyBoard(): (Piece | null)[][] {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

describe('getRookMoves', () => {
  it('returns all horizontal and vertical moves from an empty board center', () => {
    const board = emptyBoard();
    const position: Position = { row: 3, col: 3 };
    board[3][3] = { type: 'rook', color: 'white' };

    const moves = getRookMoves(board, position);

    // From (3,3), rook can move along row 3 and col 3
    // Row 3: cols 0,1,2 (left) and cols 4,5,6,7 (right) = 7 moves
    // Col 3: rows 0,1,2 (up) and rows 4,5,6,7 (down) = 7 moves
    // Total: 14 moves
    expect(moves).toHaveLength(14);

    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    // Check row moves
    for (let col = 0; col < 8; col++) {
      if (col !== 3) {
        expect(toSet.has(`3,${col}`)).toBe(true);
      }
    }

    // Check column moves
    for (let row = 0; row < 8; row++) {
      if (row !== 3) {
        expect(toSet.has(`${row},3`)).toBe(true);
      }
    }

    // All moves should originate from position
    moves.forEach(move => {
      expect(move.from).toEqual(position);
    });
  });

  it('stops at board edges (corner position)', () => {
    const board = emptyBoard();
    const position: Position = { row: 0, col: 0 };
    board[0][0] = { type: 'rook', color: 'white' };

    const moves = getRookMoves(board, position);

    // From (0,0): row 0 cols 1-7 (7 moves) + col 0 rows 1-7 (7 moves) = 14
    expect(moves).toHaveLength(14);

    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    for (let col = 1; col < 8; col++) {
      expect(toSet.has(`0,${col}`)).toBe(true);
    }
    for (let row = 1; row < 8; row++) {
      expect(toSet.has(`${row},0`)).toBe(true);
    }
  });

  it('stops sliding when blocked by a friendly piece', () => {
    const board = emptyBoard();
    const position: Position = { row: 3, col: 3 };
    board[3][3] = { type: 'rook', color: 'white' };
    // Place friendly piece at (3,5) blocking rightward movement
    board[3][5] = { type: 'pawn', color: 'white' };

    const moves = getRookMoves(board, position);

    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    // Can move right to col 4 only (col 5 is blocked by friendly)
    expect(toSet.has('3,4')).toBe(true);
    expect(toSet.has('3,5')).toBe(false);
    expect(toSet.has('3,6')).toBe(false);
    expect(toSet.has('3,7')).toBe(false);

    // Can still move left
    expect(toSet.has('3,2')).toBe(true);
    expect(toSet.has('3,1')).toBe(true);
    expect(toSet.has('3,0')).toBe(true);

    // Can still move vertically
    expect(toSet.has('0,3')).toBe(true);
    expect(toSet.has('7,3')).toBe(true);
  });

  it('can capture an enemy piece but does not slide through it', () => {
    const board = emptyBoard();
    const position: Position = { row: 3, col: 3 };
    board[3][3] = { type: 'rook', color: 'white' };
    // Place enemy piece at (3,5)
    board[3][5] = { type: 'pawn', color: 'black' };

    const moves = getRookMoves(board, position);

    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    // Can move to col 4 and capture col 5
    expect(toSet.has('3,4')).toBe(true);
    expect(toSet.has('3,5')).toBe(true); // capture
    // Cannot go beyond col 5
    expect(toSet.has('3,6')).toBe(false);
    expect(toSet.has('3,7')).toBe(false);
  });

  it('stops sliding upward when blocked by friendly piece in same column', () => {
    const board = emptyBoard();
    const position: Position = { row: 5, col: 2 };
    board[5][2] = { type: 'rook', color: 'white' };
    // Place friendly piece at (2,2) blocking upward movement
    board[2][2] = { type: 'bishop', color: 'white' };

    const moves = getRookMoves(board, position);

    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    // Can move up to row 3 (not row 2 which is friendly)
    expect(toSet.has('4,2')).toBe(true);
    expect(toSet.has('3,2')).toBe(true);
    expect(toSet.has('2,2')).toBe(false); // friendly piece
    expect(toSet.has('1,2')).toBe(false);
    expect(toSet.has('0,2')).toBe(false);

    // Can move down
    expect(toSet.has('6,2')).toBe(true);
    expect(toSet.has('7,2')).toBe(true);
  });

  it('can capture enemy piece in same column and stops beyond', () => {
    const board = emptyBoard();
    const position: Position = { row: 5, col: 2 };
    board[5][2] = { type: 'rook', color: 'white' };
    // Place enemy piece at (2,2)
    board[2][2] = { type: 'bishop', color: 'black' };

    const moves = getRookMoves(board, position);

    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    expect(toSet.has('4,2')).toBe(true);
    expect(toSet.has('3,2')).toBe(true);
    expect(toSet.has('2,2')).toBe(true); // capture
    expect(toSet.has('1,2')).toBe(false); // cannot go beyond
    expect(toSet.has('0,2')).toBe(false);
  });

  it('returns empty moves when completely surrounded by friendly pieces', () => {
    const board = emptyBoard();
    const position: Position = { row: 3, col: 3 };
    board[3][3] = { type: 'rook', color: 'white' };
    board[3][4] = { type: 'pawn', color: 'white' };
    board[3][2] = { type: 'pawn', color: 'white' };
    board[2][3] = { type: 'pawn', color: 'white' };
    board[4][3] = { type: 'pawn', color: 'white' };

    const moves = getRookMoves(board, position);

    expect(moves).toHaveLength(0);
  });

  it('returns moves for black rook correctly', () => {
    const board = emptyBoard();
    const position: Position = { row: 7, col: 7 };
    board[7][7] = { type: 'rook', color: 'black' };

    const moves = getRookMoves(board, position);

    // From corner (7,7): row 7 cols 0-6 (7 moves) + col 7 rows 0-6 (7 moves) = 14
    expect(moves).toHaveLength(14);

    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    for (let col = 0; col < 7; col++) {
      expect(toSet.has(`7,${col}`)).toBe(true);
    }
    for (let row = 0; row < 7; row++) {
      expect(toSet.has(`${row},7`)).toBe(true);
    }
  });

  it('move objects have correct from position', () => {
    const board = emptyBoard();
    const position: Position = { row: 2, col: 4 };
    board[2][4] = { type: 'rook', color: 'white' };

    const moves = getRookMoves(board, position);

    moves.forEach(move => {
      expect(move.from.row).toBe(2);
      expect(move.from.col).toBe(4);
    });
  });

  it('blocked by multiple pieces in same rank', () => {
    const board = emptyBoard();
    const position: Position = { row: 4, col: 4 };
    board[4][4] = { type: 'rook', color: 'white' };
    board[4][6] = { type: 'pawn', color: 'black' }; // enemy to the right
    board[4][2] = { type: 'pawn', color: 'white' }; // friendly to the left

    const moves = getRookMoves(board, position);

    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    // Right: can reach col 5 and capture col 6
    expect(toSet.has('4,5')).toBe(true);
    expect(toSet.has('4,6')).toBe(true); // capture
    expect(toSet.has('4,7')).toBe(false);

    // Left: can reach col 3 only (col 2 is friendly)
    expect(toSet.has('4,3')).toBe(true);
    expect(toSet.has('4,2')).toBe(false);
    expect(toSet.has('4,1')).toBe(false);
    expect(toSet.has('4,0')).toBe(false);
  });

  it('handles rook on edge of board (row 0)', () => {
    const board = emptyBoard();
    const position: Position = { row: 0, col: 4 };
    board[0][4] = { type: 'rook', color: 'white' };

    const moves = getRookMoves(board, position);

    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    // Can move along row 0 (cols 0-3 and 5-7)
    for (let col = 0; col < 8; col++) {
      if (col !== 4) {
        expect(toSet.has(`0,${col}`)).toBe(true);
      }
    }

    // Can move down col 4 (rows 1-7)
    for (let row = 1; row < 8; row++) {
      expect(toSet.has(`${row},4`)).toBe(true);
    }

    // No moves into negative rows
    expect(toSet.has('-1,4')).toBe(false);
  });
});