// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { createInitialBoard } from '../board/createInitialBoard';
import type { Board, Piece } from '../types';

describe('createInitialBoard', () => {
  let board: Board;

  beforeEach(() => {
    board = createInitialBoard();
  });

  it('returns an 8x8 board', () => {
    expect(board).toHaveLength(8);
    for (const row of board) {
      expect(row).toHaveLength(8);
    }
  });

  // ── Black back rank (row 0 = rank 8) ──────────────────────────────────────

  it('has black rooks at [0][0] and [0][7]', () => {
    const rook00 = board[0][0];
    expect(rook00).not.toBeNull();
    expect(rook00!.type).toBe('rook');
    expect(rook00!.color).toBe('black');

    const rook07 = board[0][7];
    expect(rook07).not.toBeNull();
    expect(rook07!.type).toBe('rook');
    expect(rook07!.color).toBe('black');
  });

  it('has black knights at [0][1] and [0][6]', () => {
    const knight01 = board[0][1];
    expect(knight01).not.toBeNull();
    expect(knight01!.type).toBe('knight');
    expect(knight01!.color).toBe('black');

    const knight06 = board[0][6];
    expect(knight06).not.toBeNull();
    expect(knight06!.type).toBe('knight');
    expect(knight06!.color).toBe('black');
  });

  it('has black bishops at [0][2] and [0][5]', () => {
    const bishop02 = board[0][2];
    expect(bishop02).not.toBeNull();
    expect(bishop02!.type).toBe('bishop');
    expect(bishop02!.color).toBe('black');

    const bishop05 = board[0][5];
    expect(bishop05).not.toBeNull();
    expect(bishop05!.type).toBe('bishop');
    expect(bishop05!.color).toBe('black');
  });

  it('has black queen at [0][3]', () => {
    const queen = board[0][3];
    expect(queen).not.toBeNull();
    expect(queen!.type).toBe('queen');
    expect(queen!.color).toBe('black');
  });

  it('has black king at [0][4]', () => {
    const king = board[0][4];
    expect(king).not.toBeNull();
    expect(king!.type).toBe('king');
    expect(king!.color).toBe('black');
  });

  // ── Black pawns (row 1 = rank 7) ──────────────────────────────────────────

  it('has black pawns on row 1 (all 8 columns)', () => {
    for (let col = 0; col < 8; col++) {
      const pawn = board[1][col];
      expect(pawn).not.toBeNull();
      expect(pawn!.type).toBe('pawn');
      expect(pawn!.color).toBe('black');
    }
  });

  // ── Empty rows in the middle (rows 2–5) ───────────────────────────────────

  it('has null in every cell of rows 2 through 5', () => {
    for (let row = 2; row <= 5; row++) {
      for (let col = 0; col < 8; col++) {
        expect(board[row][col]).toBeNull();
      }
    }
  });

  // ── White pawns (row 6 = rank 2) ──────────────────────────────────────────

  it('has white pawns on row 6 (all 8 columns)', () => {
    for (let col = 0; col < 8; col++) {
      const pawn = board[6][col];
      expect(pawn).not.toBeNull();
      expect(pawn!.type).toBe('pawn');
      expect(pawn!.color).toBe('white');
    }
  });

  // ── White back rank (row 7 = rank 1) ──────────────────────────────────────

  it('has white rooks at [7][0] and [7][7]', () => {
    const rook70 = board[7][0];
    expect(rook70).not.toBeNull();
    expect(rook70!.type).toBe('rook');
    expect(rook70!.color).toBe('white');

    const rook77 = board[7][7];
    expect(rook77).not.toBeNull();
    expect(rook77!.type).toBe('rook');
    expect(rook77!.color).toBe('white');
  });

  it('has white knights at [7][1] and [7][6]', () => {
    const knight71 = board[7][1];
    expect(knight71).not.toBeNull();
    expect(knight71!.type).toBe('knight');
    expect(knight71!.color).toBe('white');

    const knight76 = board[7][6];
    expect(knight76).not.toBeNull();
    expect(knight76!.type).toBe('knight');
    expect(knight76!.color).toBe('white');
  });

  it('has white bishops at [7][2] and [7][5]', () => {
    const bishop72 = board[7][2];
    expect(bishop72).not.toBeNull();
    expect(bishop72!.type).toBe('bishop');
    expect(bishop72!.color).toBe('white');

    const bishop75 = board[7][5];
    expect(bishop75).not.toBeNull();
    expect(bishop75!.type).toBe('bishop');
    expect(bishop75!.color).toBe('white');
  });

  it('has white queen at [7][3]', () => {
    const queen = board[7][3];
    expect(queen).not.toBeNull();
    expect(queen!.type).toBe('queen');
    expect(queen!.color).toBe('white');
  });

  it('has white king at [7][4]', () => {
    const king = board[7][4];
    expect(king).not.toBeNull();
    expect(king!.type).toBe('king');
    expect(king!.color).toBe('white');
  });

  // ── Aggregate piece counts ────────────────────────────────────────────────

  it('has exactly 32 pieces in total', () => {
    let count = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if (board[row][col] !== null) {
          count++;
        }
      }
    }
    expect(count).toBe(32);
  });

  it('has exactly 16 white pieces and 16 black pieces', () => {
    let white = 0;
    let black = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null) {
          if (piece.color === 'white') white++;
          else black++;
        }
      }
    }
    expect(white).toBe(16);
    expect(black).toBe(16);
  });

  it('has exactly 8 white pawns', () => {
    const whitePawns = getAllPieces(board).filter(
      (p) => p.color === 'white' && p.type === 'pawn'
    );
    expect(whitePawns).toHaveLength(8);
  });

  it('has exactly 8 black pawns', () => {
    const blackPawns = getAllPieces(board).filter(
      (p) => p.color === 'black' && p.type === 'pawn'
    );
    expect(blackPawns).toHaveLength(8);
  });

  it('has exactly 2 white rooks', () => {
    const pieces = getAllPieces(board).filter(
      (p) => p.color === 'white' && p.type === 'rook'
    );
    expect(pieces).toHaveLength(2);
  });

  it('has exactly 2 black rooks', () => {
    const pieces = getAllPieces(board).filter(
      (p) => p.color === 'black' && p.type === 'rook'
    );
    expect(pieces).toHaveLength(2);
  });

  it('has exactly 2 white knights', () => {
    const pieces = getAllPieces(board).filter(
      (p) => p.color === 'white' && p.type === 'knight'
    );
    expect(pieces).toHaveLength(2);
  });

  it('has exactly 2 black knights', () => {
    const pieces = getAllPieces(board).filter(
      (p) => p.color === 'black' && p.type === 'knight'
    );
    expect(pieces).toHaveLength(2);
  });

  it('has exactly 2 white bishops', () => {
    const pieces = getAllPieces(board).filter(
      (p) => p.color === 'white' && p.type === 'bishop'
    );
    expect(pieces).toHaveLength(2);
  });

  it('has exactly 2 black bishops', () => {
    const pieces = getAllPieces(board).filter(
      (p) => p.color === 'black' && p.type === 'bishop'
    );
    expect(pieces).toHaveLength(2);
  });

  it('has exactly 1 white queen', () => {
    const pieces = getAllPieces(board).filter(
      (p) => p.color === 'white' && p.type === 'queen'
    );
    expect(pieces).toHaveLength(1);
  });

  it('has exactly 1 black queen', () => {
    const pieces = getAllPieces(board).filter(
      (p) => p.color === 'black' && p.type === 'queen'
    );
    expect(pieces).toHaveLength(1);
  });

  it('has exactly 1 white king', () => {
    const pieces = getAllPieces(board).filter(
      (p) => p.color === 'white' && p.type === 'king'
    );
    expect(pieces).toHaveLength(1);
  });

  it('has exactly 1 black king', () => {
    const pieces = getAllPieces(board).filter(
      (p) => p.color === 'black' && p.type === 'king'
    );
    expect(pieces).toHaveLength(1);
  });

  // ── Board immutability: each call returns a fresh board ───────────────────

  it('returns a new board instance on each call', () => {
    const board1 = createInitialBoard();
    const board2 = createInitialBoard();
    expect(board1).not.toBe(board2);
  });

  it('mutating one returned board does not affect another', () => {
    const board1 = createInitialBoard();
    const board2 = createInitialBoard();

    // Remove a piece from board1
    board1[0][0] = null;

    const rook = board2[0][0];
    expect(rook).not.toBeNull();
    expect(rook!.type).toBe('rook');
    expect(rook!.color).toBe('black');
  });
});

// ── Helper ────────────────────────────────────────────────────────────────────

function getAllPieces(board: Board): Piece[] {
  const pieces: Piece[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const cell = board[row][col];
      if (cell !== null) {
        pieces.push(cell);
      }
    }
  }
  return pieces;
}