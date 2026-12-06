// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { Board, Piece, Position } from '../types';
import { getBishopMoves } from '../moves/bishopMoves';

function emptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

function placePiece(board: Board, row: number, col: number, piece: Piece): void {
  board[row][col] = piece;
}

describe('getBishopMoves', () => {
  it('returns empty array when position has no piece', () => {
    const board = emptyBoard();
    const position: Position = { row: 3, col: 3 };
    const moves = getBishopMoves(board, position);
    expect(moves).toEqual([]);
  });

  it('returns all diagonal moves from center of empty board', () => {
    const board = emptyBoard();
    const position: Position = { row: 3, col: 3 };
    placePiece(board, 3, 3, { type: 'bishop', color: 'white' });

    const moves = getBishopMoves(board, position);

    // From (3,3) on empty board: diagonals in 4 directions
    // NE: (2,4),(1,5),(0,6)
    // NW: (2,2),(1,1),(0,0)
    // SE: (4,4),(5,5),(6,6),(7,7)
    // SW: (4,2),(5,1),(6,0)
    expect(moves.length).toBe(13);

    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    // NE diagonal
    expect(toSet.has('2,4')).toBe(true);
    expect(toSet.has('1,5')).toBe(true);
    expect(toSet.has('0,6')).toBe(true);

    // NW diagonal
    expect(toSet.has('2,2')).toBe(true);
    expect(toSet.has('1,1')).toBe(true);
    expect(toSet.has('0,0')).toBe(true);

    // SE diagonal
    expect(toSet.has('4,4')).toBe(true);
    expect(toSet.has('5,5')).toBe(true);
    expect(toSet.has('6,6')).toBe(true);
    expect(toSet.has('7,7')).toBe(true);

    // SW diagonal
    expect(toSet.has('4,2')).toBe(true);
    expect(toSet.has('5,1')).toBe(true);
    expect(toSet.has('6,0')).toBe(true);
  });

  it('move from property matches the given position', () => {
    const board = emptyBoard();
    const position: Position = { row: 3, col: 3 };
    placePiece(board, 3, 3, { type: 'bishop', color: 'white' });

    const moves = getBishopMoves(board, position);

    for (const move of moves) {
      expect(move.from.row).toBe(3);
      expect(move.from.col).toBe(3);
    }
  });

  it('stops at board edges (corner position)', () => {
    const board = emptyBoard();
    const position: Position = { row: 0, col: 0 };
    placePiece(board, 0, 0, { type: 'bishop', color: 'white' });

    const moves = getBishopMoves(board, position);

    // From (0,0) only SE diagonal: (1,1),(2,2),(3,3),(4,4),(5,5),(6,6),(7,7)
    expect(moves.length).toBe(7);

    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));
    expect(toSet.has('1,1')).toBe(true);
    expect(toSet.has('2,2')).toBe(true);
    expect(toSet.has('3,3')).toBe(true);
    expect(toSet.has('4,4')).toBe(true);
    expect(toSet.has('5,5')).toBe(true);
    expect(toSet.has('6,6')).toBe(true);
    expect(toSet.has('7,7')).toBe(true);
  });

  it('stops at board edges (another corner)', () => {
    const board = emptyBoard();
    const position: Position = { row: 7, col: 7 };
    placePiece(board, 7, 7, { type: 'bishop', color: 'white' });

    const moves = getBishopMoves(board, position);

    // From (7,7) only NW diagonal: (6,6),(5,5),(4,4),(3,3),(2,2),(1,1),(0,0)
    expect(moves.length).toBe(7);

    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));
    expect(toSet.has('6,6')).toBe(true);
    expect(toSet.has('5,5')).toBe(true);
    expect(toSet.has('0,0')).toBe(true);
  });

  it('stops at a friendly piece (cannot capture own piece)', () => {
    const board = emptyBoard();
    const position: Position = { row: 3, col: 3 };
    placePiece(board, 3, 3, { type: 'bishop', color: 'white' });
    // Block NE diagonal at (1,5)
    placePiece(board, 1, 5, { type: 'pawn', color: 'white' });

    const moves = getBishopMoves(board, position);
    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    // NE: (2,4) reachable, (1,5) blocked (friendly), (0,6) not reachable
    expect(toSet.has('2,4')).toBe(true);
    expect(toSet.has('1,5')).toBe(false);
    expect(toSet.has('0,6')).toBe(false);
  });

  it('can capture an enemy piece and stops beyond it', () => {
    const board = emptyBoard();
    const position: Position = { row: 3, col: 3 };
    placePiece(board, 3, 3, { type: 'bishop', color: 'white' });
    // Enemy piece on NE diagonal at (1,5)
    placePiece(board, 1, 5, { type: 'pawn', color: 'black' });

    const moves = getBishopMoves(board, position);
    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    // NE: (2,4) reachable, (1,5) capturable, (0,6) not reachable
    expect(toSet.has('2,4')).toBe(true);
    expect(toSet.has('1,5')).toBe(true);
    expect(toSet.has('0,6')).toBe(false);

    // Verify capture is marked
    const captureMove = moves.find(m => m.to.row === 1 && m.to.col === 5);
    expect(captureMove).toBeDefined();
    if (captureMove) {
      expect(captureMove.capture).toBeDefined();
      expect(captureMove.capture?.type).toBe('pawn');
      expect(captureMove.capture?.color).toBe('black');
    }
  });

  it('is blocked in all four directions by friendly pieces', () => {
    const board = emptyBoard();
    const position: Position = { row: 4, col: 4 };
    placePiece(board, 4, 4, { type: 'bishop', color: 'white' });

    // Block all diagonals one step away
    placePiece(board, 3, 3, { type: 'pawn', color: 'white' }); // NW
    placePiece(board, 3, 5, { type: 'pawn', color: 'white' }); // NE
    placePiece(board, 5, 3, { type: 'pawn', color: 'white' }); // SW
    placePiece(board, 5, 5, { type: 'pawn', color: 'white' }); // SE

    const moves = getBishopMoves(board, position);
    expect(moves.length).toBe(0);
  });

  it('can capture in all four directions with enemy pieces one step away', () => {
    const board = emptyBoard();
    const position: Position = { row: 4, col: 4 };
    placePiece(board, 4, 4, { type: 'bishop', color: 'white' });

    // Enemy pieces one step away in all diagonals
    placePiece(board, 3, 3, { type: 'pawn', color: 'black' }); // NW
    placePiece(board, 3, 5, { type: 'pawn', color: 'black' }); // NE
    placePiece(board, 5, 3, { type: 'pawn', color: 'black' }); // SW
    placePiece(board, 5, 5, { type: 'pawn', color: 'black' }); // SE

    const moves = getBishopMoves(board, position);
    expect(moves.length).toBe(4);

    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));
    expect(toSet.has('3,3')).toBe(true);
    expect(toSet.has('3,5')).toBe(true);
    expect(toSet.has('5,3')).toBe(true);
    expect(toSet.has('5,5')).toBe(true);

    for (const move of moves) {
      expect(move.capture).toBeDefined();
      expect(move.capture?.color).toBe('black');
    }
  });

  it('handles black bishop correctly', () => {
    const board = emptyBoard();
    const position: Position = { row: 3, col: 3 };
    placePiece(board, 3, 3, { type: 'bishop', color: 'black' });
    // Friendly black pawn blocks SW direction
    placePiece(board, 5, 1, { type: 'pawn', color: 'black' });

    const moves = getBishopMoves(board, position);
    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    // SW: (4,2) reachable, (5,1) blocked (friendly black)
    expect(toSet.has('4,2')).toBe(true);
    expect(toSet.has('5,1')).toBe(false);
    expect(toSet.has('6,0')).toBe(false);
  });

  it('black bishop can capture white piece on diagonal', () => {
    const board = emptyBoard();
    const position: Position = { row: 3, col: 3 };
    placePiece(board, 3, 3, { type: 'bishop', color: 'black' });
    // Enemy white piece on SE diagonal
    placePiece(board, 5, 5, { type: 'rook', color: 'white' });

    const moves = getBishopMoves(board, position);
    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    expect(toSet.has('4,4')).toBe(true);
    expect(toSet.has('5,5')).toBe(true);
    expect(toSet.has('6,6')).toBe(false);

    const captureMove = moves.find(m => m.to.row === 5 && m.to.col === 5);
    expect(captureMove?.capture?.type).toBe('rook');
    expect(captureMove?.capture?.color).toBe('white');
  });

  it('returns no moves when multiple friendly pieces surround in all diagonals at distance 2', () => {
    const board = emptyBoard();
    const position: Position = { row: 4, col: 4 };
    placePiece(board, 4, 4, { type: 'bishop', color: 'white' });

    // Block at distance 2 in all diagonals, with nothing at distance 1
    placePiece(board, 2, 2, { type: 'pawn', color: 'white' }); // NW distance 2
    placePiece(board, 2, 6, { type: 'pawn', color: 'white' }); // NE distance 2
    placePiece(board, 6, 2, { type: 'pawn', color: 'white' }); // SW distance 2
    placePiece(board, 6, 6, { type: 'pawn', color: 'white' }); // SE distance 2

    const moves = getBishopMoves(board, position);
    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    // Distance 1 squares should be reachable
    expect(toSet.has('3,3')).toBe(true);
    expect(toSet.has('3,5')).toBe(true);
    expect(toSet.has('5,3')).toBe(true);
    expect(toSet.has('5,5')).toBe(true);

    // Distance 2 squares blocked by friendly
    expect(toSet.has('2,2')).toBe(false);
    expect(toSet.has('2,6')).toBe(false);
    expect(toSet.has('6,2')).toBe(false);
    expect(toSet.has('6,6')).toBe(false);
  });

  it('move objects have correct from and to positions', () => {
    const board = emptyBoard();
    const position: Position = { row: 0, col: 0 };
    placePiece(board, 0, 0, { type: 'bishop', color: 'white' });

    const moves = getBishopMoves(board, position);

    for (const move of moves) {
      expect(move.from).toEqual({ row: 0, col: 0 });
      expect(move.to.row).toBeGreaterThanOrEqual(0);
      expect(move.to.row).toBeLessThanOrEqual(7);
      expect(move.to.col).toBeGreaterThanOrEqual(0);
      expect(move.to.col).toBeLessThanOrEqual(7);
    }
  });

  it('non-capture moves have null or undefined capture field', () => {
    const board = emptyBoard();
    const position: Position = { row: 3, col: 3 };
    placePiece(board, 3, 3, { type: 'bishop', color: 'white' });

    const moves = getBishopMoves(board, position);

    for (const move of moves) {
      if (move.capture !== undefined && move.capture !== null) {
        // This is a capture move - should not exist on empty board
        expect(true).toBe(false);
      }
    }
  });

  it('handles bishop at edge row but middle column', () => {
    const board = emptyBoard();
    const position: Position = { row: 0, col: 4 };
    placePiece(board, 0, 4, { type: 'bishop', color: 'white' });

    const moves = getBishopMoves(board, position);

    // From (0,4): only SE and SW diagonals
    // SE: (1,5),(2,6),(3,7)
    // SW: (1,3),(2,2),(3,1),(4,0)
    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    expect(toSet.has('1,5')).toBe(true);
    expect(toSet.has('2,6')).toBe(true);
    expect(toSet.has('3,7')).toBe(true);
    expect(toSet.has('1,3')).toBe(true);
    expect(toSet.has('2,2')).toBe(true);
    expect(toSet.has('3,1')).toBe(true);
    expect(toSet.has('4,0')).toBe(true);

    expect(moves.length).toBe(7);
  });

  it('handles multiple enemy pieces on same diagonal - only first is capturable', () => {
    const board = emptyBoard();
    const position: Position = { row: 0, col: 0 };
    placePiece(board, 0, 0, { type: 'bishop', color: 'white' });
    placePiece(board, 2, 2, { type: 'pawn', color: 'black' });
    placePiece(board, 4, 4, { type: 'pawn', color: 'black' });

    const moves = getBishopMoves(board, position);
    const toSet = new Set(moves.map(m => `${m.to.row},${m.to.col}`));

    expect(toSet.has('1,1')).toBe(true);
    expect(toSet.has('2,2')).toBe(true); // first enemy - capturable
    expect(toSet.has('3,3')).toBe(false); // beyond first enemy
    expect(toSet.has('4,4')).toBe(false); // second enemy - not reachable
  });
});