// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { createInitialBoard, cloneBoard, getPiece, setPiece, isInBounds } from '../board';
import {
  getCandidateMoves,
  getPawnCandidateMoves,
  getRookCandidateMoves,
  getBishopCandidateMoves,
  getQueenCandidateMoves,
  getKnightCandidateMoves,
  getKingCandidateMoves,
  getSlidingMoves,
} from '../moveGeneration';
import { getPawnCandidateMovesWithEnPassant } from '../moveGeneration';
import {
  findKingPosition,
  isSquareAttackedBy,
  isKingInCheck,
  filterLegalMoves,
} from '../checkDetection';
import type { Board, Piece, Position, Square, Color } from '../types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function emptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

function placePiece(board: Board, row: number, col: number, piece: Piece): void {
  board[row][col] = piece;
}

function makePiece(type: Piece['type'], color: Color, hasMoved = false): Piece {
  return { type, color, hasMoved };
}

function toSet(positions: Position[]): Set<string> {
  return new Set(positions.map((p) => `${p.row},${p.col}`));
}

function movesToSet(moves: { to: Position }[]): Set<string> {
  return new Set(moves.map((m) => `${m.to.row},${m.to.col}`));
}

// ---------------------------------------------------------------------------
// 1. Board initialisation
// ---------------------------------------------------------------------------

describe('createInitialBoard', () => {
  let board: Board;

  beforeEach(() => {
    board = createInitialBoard();
  });

  it('returns an 8×8 board', () => {
    expect(board).toHaveLength(8);
    board.forEach((row) => expect(row).toHaveLength(8));
  });

  // Black occupies rows 0-1
  it('places black rooks at (0,0) and (0,7)', () => {
    expect(getPiece(board, { row: 0, col: 0 })).toMatchObject({ type: 'rook', color: 'black' });
    expect(getPiece(board, { row: 0, col: 7 })).toMatchObject({ type: 'rook', color: 'black' });
  });

  it('places black knights at (0,1) and (0,6)', () => {
    expect(getPiece(board, { row: 0, col: 1 })).toMatchObject({ type: 'knight', color: 'black' });
    expect(getPiece(board, { row: 0, col: 6 })).toMatchObject({ type: 'knight', color: 'black' });
  });

  it('places black bishops at (0,2) and (0,5)', () => {
    expect(getPiece(board, { row: 0, col: 2 })).toMatchObject({ type: 'bishop', color: 'black' });
    expect(getPiece(board, { row: 0, col: 5 })).toMatchObject({ type: 'bishop', color: 'black' });
  });

  it('places black queen at (0,3)', () => {
    expect(getPiece(board, { row: 0, col: 3 })).toMatchObject({ type: 'queen', color: 'black' });
  });

  it('places black king at (0,4)', () => {
    expect(getPiece(board, { row: 0, col: 4 })).toMatchObject({ type: 'king', color: 'black' });
  });

  it('fills row 1 with black pawns', () => {
    for (let col = 0; col < 8; col++) {
      expect(getPiece(board, { row: 1, col })).toMatchObject({ type: 'pawn', color: 'black' });
    }
  });

  // White occupies rows 6-7
  it('fills row 6 with white pawns', () => {
    for (let col = 0; col < 8; col++) {
      expect(getPiece(board, { row: 6, col })).toMatchObject({ type: 'pawn', color: 'white' });
    }
  });

  it('places white rooks at (7,0) and (7,7)', () => {
    expect(getPiece(board, { row: 7, col: 0 })).toMatchObject({ type: 'rook', color: 'white' });
    expect(getPiece(board, { row: 7, col: 7 })).toMatchObject({ type: 'rook', color: 'white' });
  });

  it('places white knights at (7,1) and (7,6)', () => {
    expect(getPiece(board, { row: 7, col: 1 })).toMatchObject({ type: 'knight', color: 'white' });
    expect(getPiece(board, { row: 7, col: 6 })).toMatchObject({ type: 'knight', color: 'white' });
  });

  it('places white bishops at (7,2) and (7,5)', () => {
    expect(getPiece(board, { row: 7, col: 2 })).toMatchObject({ type: 'bishop', color: 'white' });
    expect(getPiece(board, { row: 7, col: 5 })).toMatchObject({ type: 'bishop', color: 'white' });
  });

  it('places white queen at (7,3)', () => {
    expect(getPiece(board, { row: 7, col: 3 })).toMatchObject({ type: 'queen', color: 'white' });
  });

  it('places white king at (7,4)', () => {
    expect(getPiece(board, { row: 7, col: 4 })).toMatchObject({ type: 'king', color: 'white' });
  });

  it('leaves rows 2-5 empty', () => {
    for (let row = 2; row <= 5; row++) {
      for (let col = 0; col < 8; col++) {
        expect(getPiece(board, { row, col })).toBeNull();
      }
    }
  });

  it('contains exactly 32 pieces', () => {
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] !== null) count++;
      }
    }
    expect(count).toBe(32);
  });

  it('all pieces start with hasMoved = false', () => {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = board[r][c];
        if (sq !== null) expect(sq.hasMoved).toBe(false);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// 2. Board utility helpers
// ---------------------------------------------------------------------------

describe('isInBounds', () => {
  it('accepts all squares on an 8×8 board', () => {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        expect(isInBounds({ row: r, col: c })).toBe(true);
      }
    }
  });

  it('rejects negative row', () => expect(isInBounds({ row: -1, col: 0 })).toBe(false));
  it('rejects row >= 8', () => expect(isInBounds({ row: 8, col: 0 })).toBe(false));
  it('rejects negative col', () => expect(isInBounds({ row: 0, col: -1 })).toBe(false));
  it('rejects col >= 8', () => expect(isInBounds({ row: 0, col: 8 })).toBe(false));
});

describe('getPiece / setPiece', () => {
  it('returns null on empty board', () => {
    const board = emptyBoard();
    expect(getPiece(board, { row: 3, col: 3 })).toBeNull();
  });

  it('returns piece after setPiece', () => {
    const board = emptyBoard();
    const piece = makePiece('queen', 'white');
    setPiece(board, { row: 4, col: 4 }, piece);
    expect(getPiece(board, { row: 4, col: 4 })).toEqual(piece);
  });

  it('setPiece with null clears a square', () => {
    const board = emptyBoard();
    setPiece(board, { row: 2, col: 2 }, makePiece('rook', 'black'));
    setPiece(board, { row: 2, col: 2 }, null);
    expect(getPiece(board, { row: 2, col: 2 })).toBeNull();
  });
});

describe('cloneBoard', () => {
  it('produces a deep copy — mutating clone does not affect original', () => {
    const original = createInitialBoard();
    const clone = cloneBoard(original);
    clone[6][0] = null;
    expect(original[6][0]).not.toBeNull();
  });

  it('clone equals original content', () => {
    const original = createInitialBoard();
    const clone = cloneBoard(original);
    expect(clone).toEqual(original);
  });
});

// ---------------------------------------------------------------------------
// 3. Pawn movement
// ---------------------------------------------------------------------------

describe('getPawnCandidateMoves — white pawn', () => {
  it('moves one square forward from an arbitrary row', () => {
    const board = emptyBoard();
    const pawn = makePiece('pawn', 'white', true);
    placePiece(board, 4, 3, pawn);
    const moves = getPawnCandidateMoves(board, { row: 4, col: 3 }, pawn);
    const targets = movesToSet(moves);
    expect(targets.has('3,3')).toBe(true);
  });

  it('moves two squares forward from starting row (row 6)', () => {
    const board = emptyBoard();
    const pawn = makePiece('pawn', 'white', false);
    placePiece(board, 6, 4, pawn);
    const moves = getPawnCandidateMoves(board, { row: 6, col: 4 }, pawn);
    const targets = movesToSet(moves);
    expect(targets.has('5,4')).toBe(true);
    expect(targets.has('4,4')).toBe(true);
  });

  it('cannot move two squares if hasMoved is true', () => {
    const board = emptyBoard();
    const pawn = makePiece('pawn', 'white', true);
    placePiece(board, 6, 4, pawn);
    const moves = getPawnCandidateMoves(board, { row: 6, col: 4 }, pawn);
    const targets = movesToSet(moves);
    expect(targets.has('4,4')).toBe(false);
  });

  it('cannot move forward if blocked', () => {
    const board = emptyBoard();
    const pawn = makePiece('pawn', 'white', true);
    placePiece(board, 4, 3, pawn);
    placePiece(board, 3, 3, makePiece('pawn', 'black'));
    const moves = getPawnCandidateMoves(board, { row: 4, col: 3 }, pawn);
    const targets = movesToSet(moves);
    expect(targets.has('3,3')).toBe(false);
  });

  it('captures diagonally', () => {
    const board = emptyBoard();
    const pawn = makePiece('pawn', 'white', true);
    placePiece(board, 4, 3, pawn);
    placePiece(board, 3, 2, makePiece('rook', 'black'));
    placePiece(board, 3, 4, makePiece('bishop', 'black'));
    const moves = getPawnCandidateMoves(board, { row: 4, col: 3 }, pawn);
    const targets = movesToSet(moves);
    expect(targets.has('3,2')).toBe(true);
    expect(targets.has('3,4')).toBe(true);
  });

  it('does not capture own pieces diagonally', () => {
    const board = emptyBoard();
    const pawn = makePiece('pawn', 'white', true);
    placePiece(board, 4, 3, pawn);
    placePiece(board, 3, 2, makePiece('rook', 'white'));
    const moves = getPawnCandidateMoves(board, { row: 4, col: 3 }, pawn);
    const targets = movesToSet(moves);
    expect(targets.has('3,2')).toBe(false);
  });

  it('produces promotion moves when reaching row 0', () => {
    const board = emptyBoard();
    const pawn = makePiece('pawn', 'white', true);
    placePiece(board, 1, 3, pawn);
    const moves = getPawnCandidateMoves(board, { row: 1, col: 3 }, pawn);
    const promotionMoves = moves.filter((m) => m.moveType === 'promotion');
    expect(promotionMoves.length).toBeGreaterThan(0);
  });
});

describe('getPawnCandidateMoves — black pawn', () => {
  it('moves one square forward (downward) from an arbitrary row', () => {
    const board = emptyBoard();
    const pawn = makePiece('pawn', 'black', true);
    placePiece(board, 3, 3, pawn);
    const moves = getPawnCandidateMoves(board, { row: 3, col: 3 }, pawn);
    const targets = movesToSet(moves);
    expect(targets.has('4,3')).toBe(true);
  });

  it('moves two squares from starting row (row 1)', () => {
    const board = emptyBoard();
    const pawn = makePiece('pawn', 'black', false);
    placePiece(board, 1, 4, pawn);
    const moves = getPawnCandidateMoves(board, { row: 1, col: 4 }, pawn);
    const targets = movesToSet(moves);
    expect(targets.has('2,4')).toBe(true);
    expect(targets.has('3,4')).toBe(true);
  });

  it('produces promotion moves when reaching row 7', () => {
    const board = emptyBoard();
    const pawn = makePiece('pawn', 'black', true);
    placePiece(board, 6, 3, pawn);
    const moves = getPawnCandidateMoves(board, { row: 6, col: 3 }, pawn);
    const promotionMoves = moves.filter((m) => m.moveType === 'promotion');
    expect(promotionMoves.length).toBeGreaterThan(0);
  });
});

describe('getPawnCandidateMovesWithEnPassant', () => {
  it('white pawn can capture en passant to the left', () => {
    const board = emptyBoard();
    const wp = makePiece('pawn', 'white', true);
    placePiece(board, 3, 4, wp);
    const enPassantTarget: Position = { row: 2, col: 3 };
    const moves = getPawnCandidateMovesWithEnPassant(board, { row: 3, col: 4 }, wp, enPassantTarget);
    const epMoves = moves.filter((m) => m.moveType === 'enPassant');
    expect(epMoves.length).toBe(1);
    expect(epMoves[0].to).toEqual({ row: 2, col: 3 });
  });

  it('white pawn can capture en passant to the right', () => {
    const board = emptyBoard();
    const wp = makePiece('pawn', 'white', true);
    placePiece(board, 3, 2, wp);
    const enPassantTarget: Position = { row: 2, col: 3 };
    const moves = getPawnCandidateMovesWithEnPassant(board, { row: 3, col: 2 }, wp, enPassantTarget);
    const epMoves = moves.filter((m) => m.moveType === 'enPassant');
    expect(epMoves.length).toBe(1);
    expect(epMoves[0].to).toEqual({ row: 2, col: 3 });
  });

  it('black pawn can capture en passant', () => {
    const board = emptyBoard();
    const bp = makePiece('pawn', 'black', true);
    placePiece(board, 4, 3, bp);
    const enPassantTarget: Position = { row: 5, col: 4 };
    const moves = getPawnCandidateMovesWithEnPassant(board, { row: 4, col: 3 }, bp, enPassantTarget);
    const epMoves = moves.filter((m) => m.moveType === 'enPassant');
    expect(epMoves.length).toBe(1);
  });

  it('no en passant when target is null', () => {
    const board = emptyBoard();
    const wp = makePiece('pawn', 'white', true);
    placePiece(board, 3, 4, wp);
    const moves = getPawnCandidateMovesWithEnPassant(board, { row: 3, col: 4 }, wp, null);
    const epMoves = moves.filter((m) => m.moveType === 'enPassant');
    expect(epMoves.length).toBe(0);
  });

  it('no en passant when target square is not diagonally adjacent', () => {
    const board = emptyBoard();
    const wp = makePiece('pawn', 'white', true);
    placePiece(board, 3, 4, wp);
    const enPassantTarget: Position = { row: 2, col: 0 }; // not adjacent
    const moves = getPawnCandidateMovesWithEnPassant(board, { row: 3, col: 4 }, wp, enPassantTarget);
    const epMoves = moves.filter((m) => m.moveType === 'enPassant');
    expect(epMoves.length).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 4. Knight movement
// ---------------------------------------------------------------------------

describe('getKnightCandidateMoves', () => {
  it('knight in the centre has up to 8 moves', () => {
    const board = emptyBoard();
    const knight = makePiece('knight', 'white');
    placePiece(board, 4, 4, knight);
    const moves = getKnightCandidateMoves(board, { row: 4, col: 4 }, knight);
    expect(moves.length).toBe(8);
  });

  it('knight in corner (0,0) has exactly 2 moves', () => {
    const board = emptyBoard();
    const knight = makePiece('knight', 'white');
    placePiece(board, 0, 0, knight);
    const moves = getKnightCandidateMoves(board, { row: 0, col: 0 }, knight);
    expect(moves.length).toBe(2);
  });

  it('knight cannot land on own piece', () => {
    const board = emptyBoard();
    const knight = makePiece('knight', 'white');
    placePiece(board, 4, 4, knight);
    placePiece(board, 2, 3, makePiece('pawn', 'white'));
    const moves = getKnightCandidateMoves(board, { row: 4, col: 4 }, knight);
    const targets = movesToSet(moves);
    expect(targets.has('2,3')).toBe(false);
  });

  it('knight can capture an enemy piece', () => {
    const board = emptyBoard();
    const knight = makePiece('knight', 'white');
    placePiece(board, 4, 4, knight);
    placePiece(board, 2, 3, makePiece('pawn', 'black'));
    const moves = getKnightCandidateMoves(board, { row: 4, col: 4 }, knight);
    const captureMove = moves.find((m) => m.to.row === 2 && m.to.col === 3);
    expect(captureMove).toBeDefined();
    expect(captureMove?.moveType).toBe('capture');
  });

  it('knight jumps over pieces', () => {
    const board = emptyBoard();
    const knight = makePiece('knight', 'white');
    placePiece(board, 4, 4, knight);
    // block the path squares (not destinations) — knight should still reach (2,3)
    placePiece(board, 3, 4, makePiece('pawn', 'black'));
    placePiece(board, 4, 3, makePiece('pawn', 'black'));
    const moves = getKnightCandidateMoves(board, { row: 4, col: 4 }, knight);
    const targets = movesToSet(moves);
    expect(targets.has('2,3')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 5. Rook movement
// ---------------------------------------------------------------------------

describe('getRookCandidateMoves', () => {
  it('rook in centre of empty board has 14 moves', () => {
    const board = emptyBoard();
    const rook = makePiece('rook', 'white');
    placePiece(board, 4, 4, rook);
    const moves = getRookCandidateMoves(board, { row: 4, col: 4 }, rook);
    expect(moves.length).toBe(14);
  });

  it('rook is blocked by own piece', () => {
    const board = emptyBoard();
    const rook = makePiece('rook', 'white');
    placePiece(board, 4, 4, rook);
    placePiece(board, 4, 6, makePiece('pawn', 'white'));
    const moves = getRookCandidateMoves(board, { row: 4, col: 4 }, rook);
    const targets = movesToSet(moves);
    expect(targets.has('4,6')).toBe(false);
    expect(targets.has('4,7')).toBe(false);
    expect(targets.has('4,5')).toBe(true);
  });

  it('rook captures enemy but does not pass through', () => {
    const board = emptyBoard();
    const rook = makePiece('rook', 'white');
    placePiece(board, 4, 4, rook);
    placePiece(board, 4, 6, makePiece('pawn', 'black'));
    const moves = getRookCandidateMoves(board, { row: 4, col: 4 }, rook);
    const targets = movesToSet(moves);
    expect(targets.has('4,6')).toBe(true);
    expect(targets.has('4,7')).toBe(false);
  });

  it('rook at corner (0,0) on empty board has 14 moves', () => {
    const board = emptyBoard();
    const rook = makePiece('rook', 'white');
    placePiece(board, 0, 0, rook);
    const moves = getRookCandidateMoves(board, { row: 0, col: 0 }, rook);
    expect(moves.length).toBe(14);
  });
});

// ---------------------------------------------------------------------------
// 6. Bishop movement
// ---------------------------------------------------------------------------

describe('getBishopCandidateMoves', () => {
  it('bishop in centre of empty board has 13 moves', () => {
    const board = emptyBoard();
    const bishop = makePiece('bishop', 'white');
    placePiece(board, 4, 4, bishop);
    const moves = getBishopCandidateMoves(board, { row: 4, col: 4 }, bishop);
    expect(moves.length).toBe(13);
  });

  it('bishop is blocked by own piece on diagonal', () => {
    const board = emptyBoard();
    const bishop = makePiece('bishop', 'white');
    placePiece(board, 4, 4, bishop);
    placePiece(board, 2, 2, makePiece('pawn', 'white'));
    const moves = getBishopCandidateMoves(board, { row: 4, col: 4 }, bishop);
    const targets = movesToSet(moves);
    expect(targets.has('2,2')).toBe(false);
    expect(targets.has('3,3')).toBe(true);
  });

  it('bishop captures enemy on diagonal but does not pass through', () => {
    const board = emptyBoard();
    const bishop = makePiece('bishop', 'white');
    placePiece(board, 4, 4, bishop);
    placePiece(board, 2, 2, makePiece('rook', 'black'));
    const moves = getBishopCandidateMoves(board, { row: 4, col: 4 }, bishop);
    const targets = movesToSet(moves);
    expect(targets.has('2,2')).toBe(true);
    expect(targets.has('1,1')).toBe(false);
  });

  it('bishop at corner has 7 moves on empty board', () => {
    const board = emptyBoard();
    const bishop = makePiece('bishop', 'white');
    placePiece(board, 0, 0, bishop);
    const moves = getBishopCandidateMoves(board, { row: 0, col: 0 }, bishop);
    expect(moves.length).toBe(7);
  });
});

// ---------------------------------------------------------------------------
// 7. Queen movement
// ---------------------------------------------------------------------------

describe('getQueenCandidateMoves', () => {
  it('queen in centre of empty board has 27 moves', () => {
    const board = emptyBoard();
    const queen = makePiece('queen', 'white');
    placePiece(board, 4, 4, queen);
    const moves = getQueenCandidateMoves(board, { row: 4, col: 4 }, queen);
    expect(moves.length).toBe(27);
  });

  it('queen combines rook and bishop directions', () => {
    const board = emptyBoard();
    const queen = makePiece('queen', 'white');
    placePiece(board, 4, 4, queen);
    const moves = getQueenCandidateMoves(board, { row: 4, col: 4 }, queen);
    const targets = movesToSet(moves);
    // orthogonal
    expect(targets.has('4,0')).toBe(true);
    expect(targets.has('0,4')).toBe(true);
    // diagonal
    expect(targets.has('0,0')).toBe(true);
    expect(targets.has('7,7')).toBe(true);
  });

  it('queen is blocked by own pieces', () => {
    const board = emptyBoard();
    const queen = makePiece('queen', 'white');
    placePiece(board, 4, 4, queen);
    placePiece(board, 4, 6, makePiece('pawn', 'white'));
    const moves = getQueenCandidateMoves(board, { row: 4, col: 4 }, queen);
    const targets = movesToSet(moves);
    expect(targets.has('4,6')).toBe(false);
    expect(targets.has('4,7')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 8. King movement
// ---------------------------------------------------------------------------

describe('getKingCandidateMoves', () => {
  it('king in centre of empty board has 8 moves', () => {
    const board = emptyBoard();
    const king = makePiece('king', 'white');
    placePiece(board, 4, 4, king);
    const moves = getKingCandidateMoves(board, { row: 4, col: 4 }, king);
    // May include castling candidates — filter to normal / capture
    const basicMoves = moves.filter(
      (m) => m.moveType === 'normal' || m.moveType === 'capture'
    );
    expect(basicMoves.length).toBe(8);
  });

  it('king at corner (0,0) has 3 basic moves', () => {
    const board = emptyBoard();
    const king = makePiece('king', 'white');
    placePiece(board, 0, 0, king);
    const moves = getKingCandidateMoves(board, { row: 0, col: 0 }, king);
    const basicMoves = moves.filter(
      (m) => m.moveType === 'normal' || m.moveType === 'capture'
    );
    expect(basicMoves.length).toBe(3);
  });

  it('king cannot move to square occupied by own piece', () => {
    const board = emptyBoard();
    const king = makePiece('king', 'white');
    placePiece(board, 4, 4, king);
    placePiece(board, 4, 5, makePiece('pawn', 'white'));
    const moves = getKingCandidateMoves(board, { row: 4, col: 4 }, king);
    const targets = movesToSet(moves);
    expect(targets.has('4,5')).toBe(false);
  });

  it('king can capture an adjacent enemy piece', () => {
    const board = emptyBoard();
    const king = makePiece('king', 'white');
    placePiece(board, 4, 4, king);
    placePiece(board, 4, 5, makePiece('rook', 'black'));
    const moves = getKingCandidateMoves(board, { row: 4, col: 4 }, king);
    const captureMove = moves.find((m) => m.to.row === 4 && m.to.col === 5);
    expect(captureMove).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// 9. getCandidateMoves dispatcher
// ---------------------------------------------------------------------------

describe('getCandidateMoves', () => {
  it('returns empty array for an empty square', () => {
    const board = emptyBoard();
    const moves = getCandidateMoves(board, { row: 4, col: 4 });
    expect(moves).toEqual([]);
  });

  it('dispatches correctly for a knight', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, makePiece('knight', 'white'));
    const moves = getCandidateMoves(board, { row: 4, col: 4 });
    expect(moves.length).toBe(8);
  });

  it('dispatches correctly for a rook', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, makePiece('rook', 'white'));
    const moves = getCandidateMoves(board, { row: 4, col: 4 });
    expect(moves.length).toBe(14);
  });
});

// ---------------------------------------------------------------------------
// 10. getSlidingMoves helper
// ---------------------------------------------------------------------------

describe('getSlidingMoves', () => {
  it('slides until edge in one direction', () => {
    const board = emptyBoard();
    const rook = makePiece('rook', 'white');
    placePiece(board, 4, 0, rook);
    const moves = getSlidingMoves(board, { row: 4, col: 0 }, rook, [{ row: 0, col: 1 }]);
    expect(moves.length).toBe(7); // cols 1-7
  });

  it('stops at own piece (exclusive)', () => {
    const board = emptyBoard();
    const rook = makePiece('rook', 'white');
    placePiece(board, 4, 0, rook);
    placePiece(board, 4, 3, makePiece('pawn', 'white'));
    const moves = getSlidingMoves(board, { row: 4, col: 0 }, rook, [{ row: 0, col: 1 }]);
    expect(moves.length).toBe(2); // cols 1, 2
  });

  it('stops at enemy piece (inclusive)', () => {
    const board = emptyBoard();
    const rook = makePiece('rook', 'white');
    placePiece(board, 4, 0, rook);
    placePiece(board, 4, 3, makePiece('pawn', 'black'));
    const moves = getSlidingMoves(board, { row: 4, col: 0 }, rook, [{ row: 0, col: 1 }]);
    expect(moves.length).toBe(3); // cols 1, 2, 3
  });
});

// ---------------------------------------------------------------------------
// 11. Check detection
// ---------------------------------------------------------------------------

describe('findKingPosition', () => {
  it('finds white king at its starting position', () => {
    const board = createInitialBoard();
    const pos = findKingPosition(board, 'white');
    expect(pos).toEqual({ row: 7, col: 4 });
  });

  it('finds black king at its starting position', () => {
    const board = createInitialBoard();
    const pos = findKingPosition(board, 'black');
    expect(pos).toEqual({ row: 0, col: 4 });
  });

  it('finds white king after it has been moved', () => {
    const board = emptyBoard();
    placePiece(board, 5, 5, makePiece('king', 'white'));
    const pos = findKingPosition(board, 'white');
    expect(pos).toEqual({ row: 5, col: 5 });
  });
});

describe('isSquareAttackedBy', () => {
  it('rook attacks along the same row', () => {
    const board = emptyBoard();
    placePiece(board, 4, 0, makePiece('rook', 'black'));
    expect(isSquareAttackedBy(board, { row: 4, col: 7 }, 'black')).toBe(true);
  });

  it('rook does not attack through a blocking piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 0, makePiece('rook', 'black'));
    placePiece(board, 4, 3, makePiece('pawn', 'white'));
    expect(isSquareAttackedBy(board, { row: 4, col: 7 }, 'black')).toBe(false);
  });

  it('pawn attacks diagonally (white pawn attacks upward)', () => {
    const board = emptyBoard();
    // White pawn at (4,3) attacks (3,2) and (3,4)
    placePiece(board, 4, 3, makePiece('pawn', 'white'));
    expect(isSquareAttackedBy(board, { row: 3, col: 2 }, 'white')).toBe(true);
    expect(isSquareAttackedBy(board, { row: 3, col: 4 }, 'white')).toBe(true);
  });

  it('pawn does NOT attack forward (white pawn)', () => {
    const board = emptyBoard();
    placePiece(board, 4, 3, makePiece('pawn', 'white'));
    expect(isSquareAttackedBy(board, { row: 3, col: 3 }, 'white')).toBe(false);
  });

  it('pawn attacks diagonally (black pawn attacks downward)', () => {
    const board = emptyBoard();
    // Black pawn at (3,3) attacks (4,2) and (4,4)
    placePiece(board, 3, 3, makePiece('pawn', 'black'));
    expect(isSquareAttackedBy(board, { row: 4, col: 2 }, 'black')).toBe(true);
    expect(isSquareAttackedBy(board, { row: 4, col: 4 }, 'black')).toBe(true);
  });

  it('knight attacks in L-shape', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, makePiece('knight', 'black'));
    expect(isSquareAttackedBy(board, { row: 2, col: 3 }, 'black')).toBe(true);
    expect(isSquareAttackedBy(board, { row: 2, col: 5 }, 'black')).toBe(true);
  });
});

describe('isKingInCheck', () => {
  it('white king is not in check in initial position', () => {
    const board = createInitialBoard();
    expect(isKingInCheck(board, 'white')).toBe(false);
  });

  it('black king is not in check in initial position', () => {
    const board = createInitialBoard();
    expect(isKingInCheck(board, 'black')).toBe(false);
  });

  it('detects white king in check from rook', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, makePiece('king', 'white'));
    placePiece(board, 0, 4, makePiece('rook', 'black'));
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('detects white king in check from knight', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, makePiece('king', 'white'));
    placePiece(board, 2, 3, makePiece('knight', 'black'));
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('no check when rook is blocked', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, makePiece('king', 'white'));
    placePiece(board, 5, 4, makePiece('pawn', 'white'));
    placePiece(board, 0, 4, makePiece('rook', 'black'));
    expect(isKingInCheck(board, 'white')).toBe(false);
  });

  it('detects black king in check from bishop', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, makePiece('king', 'black'));
    placePiece(board, 4, 0, makePiece('bishop', 'white'));
    expect(isKingInCheck(board, 'black')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 12. filterLegalMoves
// ---------------------------------------------------------------------------

describe('filterLegalMoves', () => {
  it('filters out moves that leave white king in check', () => {
    const board = emptyBoard();
    // White king in e1 (7,4), white rook on (7,0) pinned by black rook on (7,7)
    placePiece(board, 7, 4, makePiece('king', 'white'));
    placePiece(board, 7, 0, makePiece('rook', 'white'));
    placePiece(board, 7, 7, makePiece('rook', 'black'));
    const whiteRook = getPiece(board, { row: 7, col: 0 }) as Piece;
    const candidateMoves = getRookCandidateMoves(board, { row: 7, col: 0 }, whiteRook);
    const legal = filterLegalMoves(board, candidateMoves, 'white');
    // The rook may only move along row 7 (stays between king and attacking rook)
    legal.forEach((m) => {
      expect(m.to.row).toBe(7);
    });
  });

  it('allows all moves when king is not under attack', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, makePiece('king', 'white'));
    const knight = makePiece('knight', 'white');
    placePiece(board, 4, 4, knight);
    const candidateMoves = getKnightCandidateMoves(board, { row: 4, col: 4 }, knight);
    const legal = filterLegalMoves(board, candidateMoves, 'white');
    expect(legal.length).toBe(candidateMoves.length);
  });
});

// ---------------------------------------------------------------------------
// 13. Boundary conditions
// ---------------------------------------------------------------------------

describe('boundary conditions', () => {
  it('piece at row 0 col 0 generates no out-of-bounds moves', () => {
    const board = emptyBoard();
    const knight = makePiece('knight', 'white');
    placePiece(board, 0, 0, knight);
    const moves = getKnightCandidateMoves(board, { row: 0, col: 0 }, knight);
    moves.forEach((m) => {
      expect(isInBounds(m.to)).toBe(true);
    });
  });

  it('piece at row 7 col 7 generates no out-of-bounds moves', () => {
    const board = emptyBoard();
    const knight = makePiece('knight', 'white');
    placePiece(board, 7, 7, knight);
    const moves = getKnightCandidateMoves(board, { row: 7, col: 7 }, knight);
    moves.forEach((m) => {
      expect(isInBounds(m.to)).toBe(true);
    });
  });

  it('all moves from initial board are within bounds', () => {
    const board = createInitialBoard();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = board[r][c];
        if (sq !== null) {
          const moves = getCandidateMoves(board, { row: r, col: c });
          moves.forEach((m) => {
            expect(isInBounds(m.to)).toBe(true);
          });
        }
      }
    }
  });
});

// ---------------------------------------------------------------------------
// 14. Capture mechanics
// ---------------------------------------------------------------------------

describe('capture mechanics', () => {
  it('move type is "capture" when landing on an enemy piece', () => {
    const board = emptyBoard();
    const rook = makePiece('rook', 'white');
    placePiece(board, 4, 0, rook);
    placePiece(board, 4, 5, makePiece('pawn', 'black'));
    const moves = getRookCandidateMoves(board, { row: 4, col: 0 }, rook);
    const captureMove = moves.find((m) => m.to.row === 4 && m.to.col === 5);
    expect(captureMove).toBeDefined();
    expect(captureMove?.moveType).toBe('capture');
    expect(captureMove?.capturedPiece).not.toBeNull();
    expect(captureMove?.capturedPiece?.type).toBe('pawn');
  });

  it('move type is "normal" when landing on empty square', () => {
    const board = emptyBoard();
    const rook = makePiece('rook', 'white');
    placePiece(board, 4, 0, rook);
    const moves = getRookCandidateMoves(board, { row: 4, col: 0 }, rook);
    const normalMove = moves.find((m) => m.to.row === 4 && m.to.col === 5);
    expect(normalMove).toBeDefined();
    expect(normalMove?.moveType).toBe('normal');
    expect(normalMove?.capturedPiece).toBeNull();
  });

  it('capturing piece is recorded on the move', () => {
    const board = emptyBoard();
    const knight = makePiece('knight', 'white');
    const target = makePiece('queen', 'black');
    placePiece(board, 4, 4, knight);
    placePiece(board, 2, 3, target);
    const moves = getKnightCandidateMoves(board, { row: 4, col: 4 }, knight);
    const captureMove = moves.find((m) => m.to.row === 2 && m.to.col === 3);
    expect(captureMove?.capturedPiece).toEqual(target);
  });

  it('move includes correct "from" and "piece" fields', () => {
    const board = emptyBoard();
    const rook = makePiece('rook', 'white');
    placePiece(board, 4, 0, rook);
    const moves = getRookCandidateMoves(board, { row: 4, col: 0 }, rook);
    moves.forEach((m) => {
      expect(m.from).toEqual({ row: 4, col: 0 });
      expect(m.piece).toEqual(rook);
    });
  });
});

// ---------------------------------------------------------------------------
// 15. Initial board move count smoke-test
// ---------------------------------------------------------------------------

describe('initial board move counts', () => {
  it('white has exactly 20 candidate moves at the start', () => {
    const board = createInitialBoard();
    let total = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = board[r][c];
        if (sq !== null && sq.color === 'white') {
          total += getCandidateMoves(board, { row: r, col: c }).length;
        }
      }
    }
    expect(total).toBe(20);
  });

  it('black has exactly 20 candidate moves at the start', () => {
    const board = createInitialBoard();
    let total = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = board[r][c];
        if (sq !== null && sq.color === 'black') {
          total += getCandidateMoves(board, { row: r, col: c }).length;
        }
      }
    }
    expect(total).toBe(20);
  });
});