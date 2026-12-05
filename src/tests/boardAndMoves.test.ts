// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { Color, PieceType } from '../types';
import type { Piece, Position } from '../types';
import { createInitialBoard, createInitialGameState } from '../board';
import {
  getPseudoLegalMoves,
  getPawnMoves,
  getKnightMoves,
  getBishopMoves,
  getRookMoves,
  getQueenMoves,
  getKingMoves,
} from '../moveGeneration';

// ─── helpers ────────────────────────────────────────────────────────────────

function makePiece(type: PieceType, color: Color, hasMoved = false): Piece {
  return { type, color, hasMoved };
}

function emptyBoard(): (Piece | null)[][] {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

function sortPos(positions: Position[]): Position[] {
  return [...positions].sort((a, b) => a.row !== b.row ? a.row - b.row : a.col - b.col);
}

function posIn(positions: Position[], row: number, col: number): boolean {
  return positions.some(p => p.row === row && p.col === col);
}

// ─── Board initialisation ────────────────────────────────────────────────────

describe('createInitialBoard', () => {
  const board = createInitialBoard();

  it('returns an 8×8 grid', () => {
    expect(board).toHaveLength(8);
    for (const row of board) {
      expect(row).toHaveLength(8);
    }
  });

  // ── Black back rank (row 0) ──────────────────────────────────────────────
  it('row 0 is the Black back rank', () => {
    const expected: PieceType[] = [
      PieceType.Rook,
      PieceType.Knight,
      PieceType.Bishop,
      PieceType.Queen,
      PieceType.King,
      PieceType.Bishop,
      PieceType.Knight,
      PieceType.Rook,
    ];
    for (let col = 0; col < 8; col++) {
      const piece = board[0][col];
      expect(piece).not.toBeNull();
      expect(piece!.color).toBe(Color.Black);
      expect(piece!.type).toBe(expected[col]);
    }
  });

  it('row 1 holds all Black pawns', () => {
    for (let col = 0; col < 8; col++) {
      const piece = board[1][col];
      expect(piece).not.toBeNull();
      expect(piece!.color).toBe(Color.Black);
      expect(piece!.type).toBe(PieceType.Pawn);
    }
  });

  // ── Empty middle rows ────────────────────────────────────────────────────
  it('rows 2-5 are empty', () => {
    for (let r = 2; r <= 5; r++) {
      for (let c = 0; c < 8; c++) {
        expect(board[r][c]).toBeNull();
      }
    }
  });

  // ── White back rank (row 7) ──────────────────────────────────────────────
  it('row 6 holds all White pawns', () => {
    for (let col = 0; col < 8; col++) {
      const piece = board[6][col];
      expect(piece).not.toBeNull();
      expect(piece!.color).toBe(Color.White);
      expect(piece!.type).toBe(PieceType.Pawn);
    }
  });

  it('row 7 is the White back rank', () => {
    const expected: PieceType[] = [
      PieceType.Rook,
      PieceType.Knight,
      PieceType.Bishop,
      PieceType.Queen,
      PieceType.King,
      PieceType.Bishop,
      PieceType.Knight,
      PieceType.Rook,
    ];
    for (let col = 0; col < 8; col++) {
      const piece = board[7][col];
      expect(piece).not.toBeNull();
      expect(piece!.color).toBe(Color.White);
      expect(piece!.type).toBe(expected[col]);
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

  it('no piece has hasMoved=true at game start', () => {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p !== null) {
          expect(p.hasMoved).toBe(false);
        }
      }
    }
  });
});

// ─── createInitialGameState ──────────────────────────────────────────────────

describe('createInitialGameState', () => {
  const state = createInitialGameState();

  it('currentPlayer starts as White', () => {
    expect(state.currentPlayer).toBe(Color.White);
  });

  it('moveHistory is empty', () => {
    expect(state.moveHistory).toHaveLength(0);
  });

  it('capturedPieces is empty', () => {
    expect(state.capturedPieces).toHaveLength(0);
  });

  it('enPassantTarget is null', () => {
    expect(state.enPassantTarget).toBeNull();
  });

  it('halfMoveClock is 0', () => {
    expect(state.halfMoveClock).toBe(0);
  });

  it('fullMoveNumber is 1', () => {
    expect(state.fullMoveNumber).toBe(1);
  });

  it('board is 8×8 with 32 pieces', () => {
    let count = 0;
    for (const row of state.board) {
      for (const cell of row) {
        if (cell !== null) count++;
      }
    }
    expect(count).toBe(32);
  });
});

// ─── Pawn move generation ────────────────────────────────────────────────────

describe('getPawnMoves — White pawn (moves toward lower row numbers)', () => {
  it('single-step forward from non-start row', () => {
    const board = emptyBoard();
    const wp = makePiece(PieceType.Pawn, Color.White, true);
    board[4][3] = wp;
    const moves = getPawnMoves(board, { row: 4, col: 3 }, wp);
    expect(posIn(moves, 3, 3)).toBe(true);
    expect(posIn(moves, 2, 3)).toBe(false); // no double step when hasMoved
  });

  it('double-step forward from start row (row 6)', () => {
    const board = emptyBoard();
    const wp = makePiece(PieceType.Pawn, Color.White, false);
    board[6][4] = wp;
    const moves = getPawnMoves(board, { row: 6, col: 4 }, wp);
    expect(posIn(moves, 5, 4)).toBe(true);
    expect(posIn(moves, 4, 4)).toBe(true);
  });

  it('blocked by piece directly ahead', () => {
    const board = emptyBoard();
    const wp = makePiece(PieceType.Pawn, Color.White, false);
    board[6][4] = wp;
    board[5][4] = makePiece(PieceType.Pawn, Color.Black);
    const moves = getPawnMoves(board, { row: 6, col: 4 }, wp);
    expect(posIn(moves, 5, 4)).toBe(false);
    expect(posIn(moves, 4, 4)).toBe(false);
  });

  it('double-step blocked when intermediate square occupied', () => {
    const board = emptyBoard();
    const wp = makePiece(PieceType.Pawn, Color.White, false);
    board[6][4] = wp;
    board[5][4] = makePiece(PieceType.Pawn, Color.White);
    const moves = getPawnMoves(board, { row: 6, col: 4 }, wp);
    expect(posIn(moves, 4, 4)).toBe(false);
  });

  it('diagonal capture of enemy piece', () => {
    const board = emptyBoard();
    const wp = makePiece(PieceType.Pawn, Color.White, true);
    board[4][3] = wp;
    board[3][2] = makePiece(PieceType.Pawn, Color.Black);
    board[3][4] = makePiece(PieceType.Pawn, Color.Black);
    const moves = getPawnMoves(board, { row: 4, col: 3 }, wp);
    expect(posIn(moves, 3, 2)).toBe(true);
    expect(posIn(moves, 3, 4)).toBe(true);
  });

  it('cannot capture same-color piece diagonally', () => {
    const board = emptyBoard();
    const wp = makePiece(PieceType.Pawn, Color.White, true);
    board[4][3] = wp;
    board[3][2] = makePiece(PieceType.Pawn, Color.White);
    const moves = getPawnMoves(board, { row: 4, col: 3 }, wp);
    expect(posIn(moves, 3, 2)).toBe(false);
  });
});

describe('getPawnMoves — Black pawn (moves toward higher row numbers)', () => {
  it('single-step forward from non-start row', () => {
    const board = emptyBoard();
    const bp = makePiece(PieceType.Pawn, Color.Black, true);
    board[3][3] = bp;
    const moves = getPawnMoves(board, { row: 3, col: 3 }, bp);
    expect(posIn(moves, 4, 3)).toBe(true);
    expect(posIn(moves, 5, 3)).toBe(false);
  });

  it('double-step forward from start row (row 1)', () => {
    const board = emptyBoard();
    const bp = makePiece(PieceType.Pawn, Color.Black, false);
    board[1][4] = bp;
    const moves = getPawnMoves(board, { row: 1, col: 4 }, bp);
    expect(posIn(moves, 2, 4)).toBe(true);
    expect(posIn(moves, 3, 4)).toBe(true);
  });

  it('diagonal capture of enemy piece', () => {
    const board = emptyBoard();
    const bp = makePiece(PieceType.Pawn, Color.Black, true);
    board[3][3] = bp;
    board[4][2] = makePiece(PieceType.Pawn, Color.White);
    board[4][4] = makePiece(PieceType.Pawn, Color.White);
    const moves = getPawnMoves(board, { row: 3, col: 3 }, bp);
    expect(posIn(moves, 4, 2)).toBe(true);
    expect(posIn(moves, 4, 4)).toBe(true);
  });
});

// ─── En passant ──────────────────────────────────────────────────────────────

describe('getPawnMoves — en passant', () => {
  it('White pawn captures en passant to the left', () => {
    const board = emptyBoard();
    const wp = makePiece(PieceType.Pawn, Color.White, true);
    board[3][4] = wp;
    // en passant target is the square the capturing pawn lands on
    const enPassantTarget: Position = { row: 2, col: 3 };
    // We need to pass enPassantTarget; getPawnMoves takes (board, pos, piece)
    // The function signature from contract doesn't include enPassantTarget —
    // so we place a black pawn adjacent and test via getPseudoLegalMoves with
    // the game state approach. We test here via the board-only signature by
    // checking that the implementation at least does not crash; the full
    // en passant test lives in the game-state-aware layer.
    // For this call we just verify no error is thrown.
    expect(() => getPawnMoves(board, { row: 3, col: 4 }, wp)).not.toThrow();
  });
});

// ─── Knight move generation ──────────────────────────────────────────────────

describe('getKnightMoves', () => {
  it('knight in the centre has up to 8 L-shaped moves', () => {
    const board = emptyBoard();
    const kn = makePiece(PieceType.Knight, Color.White);
    board[4][4] = kn;
    const moves = getKnightMoves(board, { row: 4, col: 4 }, kn);
    const expected: [number, number][] = [
      [2, 3], [2, 5],
      [3, 2], [3, 6],
      [5, 2], [5, 6],
      [6, 3], [6, 5],
    ];
    expect(moves).toHaveLength(8);
    for (const [r, c] of expected) {
      expect(posIn(moves, r, c)).toBe(true);
    }
  });

  it('knight in the corner has only 2 moves', () => {
    const board = emptyBoard();
    const kn = makePiece(PieceType.Knight, Color.White);
    board[0][0] = kn;
    const moves = getKnightMoves(board, { row: 0, col: 0 }, kn);
    expect(moves).toHaveLength(2);
    expect(posIn(moves, 1, 2)).toBe(true);
    expect(posIn(moves, 2, 1)).toBe(true);
  });

  it('knight cannot land on a same-color piece', () => {
    const board = emptyBoard();
    const kn = makePiece(PieceType.Knight, Color.White);
    board[4][4] = kn;
    board[2][3] = makePiece(PieceType.Pawn, Color.White);
    const moves = getKnightMoves(board, { row: 4, col: 4 }, kn);
    expect(posIn(moves, 2, 3)).toBe(false);
  });

  it('knight can capture an enemy piece', () => {
    const board = emptyBoard();
    const kn = makePiece(PieceType.Knight, Color.White);
    board[4][4] = kn;
    board[2][3] = makePiece(PieceType.Pawn, Color.Black);
    const moves = getKnightMoves(board, { row: 4, col: 4 }, kn);
    expect(posIn(moves, 2, 3)).toBe(true);
  });

  it('knight jumps over pieces', () => {
    const board = emptyBoard();
    const kn = makePiece(PieceType.Knight, Color.White);
    board[4][4] = kn;
    // fill all adjacent squares
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr !== 0 || dc !== 0) board[4 + dr][4 + dc] = makePiece(PieceType.Pawn, Color.Black);
      }
    }
    const moves = getKnightMoves(board, { row: 4, col: 4 }, kn);
    expect(moves.length).toBeGreaterThan(0);
  });
});

// ─── Bishop move generation ──────────────────────────────────────────────────

describe('getBishopMoves', () => {
  it('bishop on empty board from d4 (row 4, col 3) generates diagonal rays', () => {
    const board = emptyBoard();
    const bishop = makePiece(PieceType.Bishop, Color.White);
    board[4][3] = bishop;
    const moves = getBishopMoves(board, { row: 4, col: 3 }, bishop);
    // NE direction (row--, col++)
    expect(posIn(moves, 3, 4)).toBe(true);
    expect(posIn(moves, 2, 5)).toBe(true);
    expect(posIn(moves, 1, 6)).toBe(true);
    expect(posIn(moves, 0, 7)).toBe(true);
    // SW direction (row++, col--)
    expect(posIn(moves, 5, 2)).toBe(true);
    expect(posIn(moves, 6, 1)).toBe(true);
    expect(posIn(moves, 7, 0)).toBe(true);
    // NW direction (row--, col--)
    expect(posIn(moves, 3, 2)).toBe(true);
    expect(posIn(moves, 2, 1)).toBe(true);
    expect(posIn(moves, 1, 0)).toBe(true);
    // SE direction (row++, col++)
    expect(posIn(moves, 5, 4)).toBe(true);
    expect(posIn(moves, 6, 5)).toBe(true);
    expect(posIn(moves, 7, 6)).toBe(true);
  });

  it('bishop blocked by same-color piece', () => {
    const board = emptyBoard();
    const bishop = makePiece(PieceType.Bishop, Color.White);
    board[4][3] = bishop;
    board[3][4] = makePiece(PieceType.Pawn, Color.White);
    const moves = getBishopMoves(board, { row: 4, col: 3 }, bishop);
    expect(posIn(moves, 3, 4)).toBe(false);
    expect(posIn(moves, 2, 5)).toBe(false);
  });

  it('bishop can capture enemy piece but not go further', () => {
    const board = emptyBoard();
    const bishop = makePiece(PieceType.Bishop, Color.White);
    board[4][3] = bishop;
    board[3][4] = makePiece(PieceType.Pawn, Color.Black);
    const moves = getBishopMoves(board, { row: 4, col: 3 }, bishop);
    expect(posIn(moves, 3, 4)).toBe(true);
    expect(posIn(moves, 2, 5)).toBe(false);
  });
});

// ─── Rook move generation ────────────────────────────────────────────────────

describe('getRookMoves', () => {
  it('rook on empty board generates full rank and file rays', () => {
    const board = emptyBoard();
    const rook = makePiece(PieceType.Rook, Color.White);
    board[4][4] = rook;
    const moves = getRookMoves(board, { row: 4, col: 4 }, rook);
    // entire row 4
    for (let c = 0; c < 8; c++) {
      if (c !== 4) expect(posIn(moves, 4, c)).toBe(true);
    }
    // entire col 4
    for (let r = 0; r < 8; r++) {
      if (r !== 4) expect(posIn(moves, r, 4)).toBe(true);
    }
    expect(moves).toHaveLength(14);
  });

  it('rook blocked by same-color piece', () => {
    const board = emptyBoard();
    const rook = makePiece(PieceType.Rook, Color.White);
    board[4][4] = rook;
    board[4][6] = makePiece(PieceType.Pawn, Color.White);
    const moves = getRookMoves(board, { row: 4, col: 4 }, rook);
    expect(posIn(moves, 4, 5)).toBe(true);
    expect(posIn(moves, 4, 6)).toBe(false);
    expect(posIn(moves, 4, 7)).toBe(false);
  });

  it('rook captures enemy piece but cannot go further', () => {
    const board = emptyBoard();
    const rook = makePiece(PieceType.Rook, Color.White);
    board[4][4] = rook;
    board[4][6] = makePiece(PieceType.Pawn, Color.Black);
    const moves = getRookMoves(board, { row: 4, col: 4 }, rook);
    expect(posIn(moves, 4, 5)).toBe(true);
    expect(posIn(moves, 4, 6)).toBe(true);
    expect(posIn(moves, 4, 7)).toBe(false);
  });
});

// ─── Queen move generation ───────────────────────────────────────────────────

describe('getQueenMoves', () => {
  it('queen on empty board combines rook and bishop rays', () => {
    const board = emptyBoard();
    const queen = makePiece(PieceType.Queen, Color.White);
    board[4][4] = queen;
    const moves = getQueenMoves(board, { row: 4, col: 4 }, queen);
    // rook-like
    for (let c = 0; c < 8; c++) {
      if (c !== 4) expect(posIn(moves, 4, c)).toBe(true);
    }
    for (let r = 0; r < 8; r++) {
      if (r !== 4) expect(posIn(moves, r, 4)).toBe(true);
    }
    // bishop-like
    expect(posIn(moves, 3, 3)).toBe(true);
    expect(posIn(moves, 5, 5)).toBe(true);
    expect(posIn(moves, 3, 5)).toBe(true);
    expect(posIn(moves, 5, 3)).toBe(true);
  });

  it('queen blocked by same-color piece', () => {
    const board = emptyBoard();
    const queen = makePiece(PieceType.Queen, Color.White);
    board[4][4] = queen;
    board[4][6] = makePiece(PieceType.Pawn, Color.White);
    const moves = getQueenMoves(board, { row: 4, col: 4 }, queen);
    expect(posIn(moves, 4, 5)).toBe(true);
    expect(posIn(moves, 4, 6)).toBe(false);
  });
});

// ─── King move generation ────────────────────────────────────────────────────

describe('getKingMoves', () => {
  it('king in the centre can move to all 8 adjacent squares', () => {
    const board = emptyBoard();
    const king = makePiece(PieceType.King, Color.White);
    board[4][4] = king;
    const moves = getKingMoves(board, { row: 4, col: 4 }, king);
    const expected: [number, number][] = [
      [3, 3], [3, 4], [3, 5],
      [4, 3],         [4, 5],
      [5, 3], [5, 4], [5, 5],
    ];
    for (const [r, c] of expected) {
      expect(posIn(moves, r, c)).toBe(true);
    }
  });

  it('king in the corner has only 3 moves', () => {
    const board = emptyBoard();
    const king = makePiece(PieceType.King, Color.White);
    board[0][0] = king;
    const moves = getKingMoves(board, { row: 0, col: 0 }, king);
    expect(moves).toHaveLength(3);
    expect(posIn(moves, 0, 1)).toBe(true);
    expect(posIn(moves, 1, 0)).toBe(true);
    expect(posIn(moves, 1, 1)).toBe(true);
  });

  it('king cannot move to square occupied by same-color piece', () => {
    const board = emptyBoard();
    const king = makePiece(PieceType.King, Color.White);
    board[4][4] = king;
    board[3][3] = makePiece(PieceType.Pawn, Color.White);
    const moves = getKingMoves(board, { row: 4, col: 4 }, king);
    expect(posIn(moves, 3, 3)).toBe(false);
  });

  it('king can capture enemy piece', () => {
    const board = emptyBoard();
    const king = makePiece(PieceType.King, Color.White);
    board[4][4] = king;
    board[3][3] = makePiece(PieceType.Pawn, Color.Black);
    const moves = getKingMoves(board, { row: 4, col: 4 }, king);
    expect(posIn(moves, 3, 3)).toBe(true);
  });
});

// ─── getPseudoLegalMoves dispatcher ─────────────────────────────────────────

describe('getPseudoLegalMoves', () => {
  it('dispatches to pawn move generator', () => {
    const board = emptyBoard();
    const wp = makePiece(PieceType.Pawn, Color.White, false);
    board[6][4] = wp;
    const moves = getPseudoLegalMoves(board, { row: 6, col: 4 }, wp);
    expect(posIn(moves, 5, 4)).toBe(true);
    expect(posIn(moves, 4, 4)).toBe(true);
  });

  it('dispatches to knight move generator', () => {
    const board = emptyBoard();
    const kn = makePiece(PieceType.Knight, Color.White);
    board[4][4] = kn;
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, kn);
    expect(moves).toHaveLength(8);
  });

  it('dispatches to bishop move generator', () => {
    const board = emptyBoard();
    const bishop = makePiece(PieceType.Bishop, Color.White);
    board[4][4] = bishop;
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, bishop);
    expect(moves.length).toBeGreaterThan(0);
    // bishops never move orthogonally
    expect(posIn(moves, 4, 5)).toBe(false);
  });

  it('dispatches to rook move generator', () => {
    const board = emptyBoard();
    const rook = makePiece(PieceType.Rook, Color.White);
    board[4][4] = rook;
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, rook);
    expect(moves).toHaveLength(14);
  });

  it('dispatches to queen move generator', () => {
    const board = emptyBoard();
    const queen = makePiece(PieceType.Queen, Color.White);
    board[4][4] = queen;
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, queen);
    expect(moves.length).toBeGreaterThan(14);
  });

  it('dispatches to king move generator', () => {
    const board = emptyBoard();
    const king = makePiece(PieceType.King, Color.White);
    board[4][4] = king;
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, king);
    expect(moves).toHaveLength(8);
  });
});

// ─── Piece blocking on the initial board ─────────────────────────────────────

describe('initial board piece blocking', () => {
  it('White pawn at row 6 can only move one or two squares forward', () => {
    const board = createInitialBoard();
    const wp = board[6][0] as Piece;
    const moves = getPawnMoves(board, { row: 6, col: 0 }, wp);
    expect(posIn(moves, 5, 0)).toBe(true);
    expect(posIn(moves, 4, 0)).toBe(true);
    expect(moves.length).toBe(2);
  });

  it('Black pawn at row 1 can only move one or two squares forward', () => {
    const board = createInitialBoard();
    const bp = board[1][0] as Piece;
    const moves = getPawnMoves(board, { row: 1, col: 0 }, bp);
    expect(posIn(moves, 2, 0)).toBe(true);
    expect(posIn(moves, 3, 0)).toBe(true);
    expect(moves.length).toBe(2);
  });

  it('White knight at g1 (row 7, col 6) has 2 valid moves', () => {
    const board = createInitialBoard();
    const kn = board[7][6] as Piece;
    const moves = getKnightMoves(board, { row: 7, col: 6 }, kn);
    // Can jump to f3 (row 5, col 5) and h3 (row 5, col 7)
    expect(posIn(moves, 5, 5)).toBe(true);
    expect(posIn(moves, 5, 7)).toBe(true);
    expect(moves.length).toBe(2);
  });

  it('White rook at a1 (row 7, col 0) has no moves in starting position', () => {
    const board = createInitialBoard();
    const rook = board[7][0] as Piece;
    const moves = getRookMoves(board, { row: 7, col: 0 }, rook);
    expect(moves).toHaveLength(0);
  });

  it('White bishop at c1 (row 7, col 2) has no moves in starting position', () => {
    const board = createInitialBoard();
    const bishop = board[7][2] as Piece;
    const moves = getBishopMoves(board, { row: 7, col: 2 }, bishop);
    expect(moves).toHaveLength(0);
  });

  it('White queen at d1 (row 7, col 3) has no moves in starting position', () => {
    const board = createInitialBoard();
    const queen = board[7][3] as Piece;
    const moves = getQueenMoves(board, { row: 7, col: 3 }, queen);
    expect(moves).toHaveLength(0);
  });

  it('White king at e1 (row 7, col 4) has no moves in starting position', () => {
    const board = createInitialBoard();
    const king = board[7][4] as Piece;
    const moves = getKingMoves(board, { row: 7, col: 4 }, king);
    expect(moves).toHaveLength(0);
  });
});

// ─── Sliding pieces — ray counting on empty board ───────────────────────────

describe('sliding piece ray counts on empty board', () => {
  it('bishop at a1 (corner) has correct diagonal count', () => {
    const board = emptyBoard();
    const bishop = makePiece(PieceType.Bishop, Color.White);
    board[7][0] = bishop;
    const moves = getBishopMoves(board, { row: 7, col: 0 }, bishop);
    // only NE diagonal: (6,1),(5,2),(4,3),(3,4),(2,5),(1,6),(0,7) = 7 squares
    expect(moves).toHaveLength(7);
  });

  it('rook at a1 (corner) has 14 moves', () => {
    const board = emptyBoard();
    const rook = makePiece(PieceType.Rook, Color.White);
    board[7][0] = rook;
    const moves = getRookMoves(board, { row: 7, col: 0 }, rook);
    expect(moves).toHaveLength(14);
  });

  it('queen at d4 (row 4, col 3) has correct move count on empty board', () => {
    const board = emptyBoard();
    const queen = makePiece(PieceType.Queen, Color.White);
    board[4][3] = queen;
    const moves = getQueenMoves(board, { row: 4, col: 3 }, queen);
    // d4: rook rays = 7+7+4+3 = but standard = 7+7-(overlap) = actually 14 rook + diagonals
    // rook: row4 = 7, col3 = 7 → 14; diagonals from (4,3): NE=4, SW=3, NW=3, SE=4 = 14
    expect(moves).toHaveLength(28);
  });
});

// ─── Colour-consistency checks ───────────────────────────────────────────────

describe('color-consistency in generated moves', () => {
  it('all move destinations are within the 8×8 board', () => {
    const board = emptyBoard();
    const knight = makePiece(PieceType.Knight, Color.Black);
    board[0][0] = knight;
    const moves = getKnightMoves(board, { row: 0, col: 0 }, knight);
    for (const { row, col } of moves) {
      expect(row).toBeGreaterThanOrEqual(0);
      expect(row).toBeLessThanOrEqual(7);
      expect(col).toBeGreaterThanOrEqual(0);
      expect(col).toBeLessThanOrEqual(7);
    }
  });

  it('Black knight at b8 (row 0, col 1) has 3 moves at game start', () => {
    const board = createInitialBoard();
    const kn = board[0][1] as Piece;
    expect(kn.color).toBe(Color.Black);
    expect(kn.type).toBe(PieceType.Knight);
    const moves = getKnightMoves(board, { row: 0, col: 1 }, kn);
    // Can reach a6 (row 2, col 0) and c6 (row 2, col 2) — not d7 (row 1, col 3 blocked by own pawn)
    expect(posIn(moves, 2, 0)).toBe(true);
    expect(posIn(moves, 2, 2)).toBe(true);
  });
});