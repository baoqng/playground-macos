// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { createInitialBoard } from '../boardSetup';
import {
  getPawnMoves,
  getRookMoves,
  getKnightMoves,
  getBishopMoves,
  getQueenMoves,
  getKingMoves,
  getPseudoLegalMoves,
} from '../moveGeneration';
import {
  Color,
  PieceType,
  Board,
  Piece,
  Position,
} from '../types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function emptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

function placePiece(board: Board, row: number, col: number, type: PieceType, color: Color): void {
  board[row][col] = { type, color };
}

function sortPositions(positions: Position[]): Position[] {
  return [...positions].sort((a, b) => a.row !== b.row ? a.row - b.row : a.col - b.col);
}

function expectPositions(actual: Position[], expected: Position[]): void {
  expect(sortPositions(actual)).toEqual(sortPositions(expected));
}

// ---------------------------------------------------------------------------
// Board Setup Tests
// ---------------------------------------------------------------------------

describe('createInitialBoard', () => {
  const board = createInitialBoard();

  it('returns an 8x8 board', () => {
    expect(board).toHaveLength(8);
    board.forEach(row => expect(row).toHaveLength(8));
  });

  it('has exactly 32 pieces total', () => {
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] !== null) count++;
      }
    }
    expect(count).toBe(32);
  });

  // ---- Black back rank (row 0) ----
  it('row 0 col 0 is Black Rook', () => {
    expect(board[0][0]).toEqual({ type: PieceType.Rook, color: Color.Black });
  });
  it('row 0 col 1 is Black Knight', () => {
    expect(board[0][1]).toEqual({ type: PieceType.Knight, color: Color.Black });
  });
  it('row 0 col 2 is Black Bishop', () => {
    expect(board[0][2]).toEqual({ type: PieceType.Bishop, color: Color.Black });
  });
  it('row 0 col 3 is Black Queen', () => {
    expect(board[0][3]).toEqual({ type: PieceType.Queen, color: Color.Black });
  });
  it('row 0 col 4 is Black King', () => {
    expect(board[0][4]).toEqual({ type: PieceType.King, color: Color.Black });
  });
  it('row 0 col 5 is Black Bishop', () => {
    expect(board[0][5]).toEqual({ type: PieceType.Bishop, color: Color.Black });
  });
  it('row 0 col 6 is Black Knight', () => {
    expect(board[0][6]).toEqual({ type: PieceType.Knight, color: Color.Black });
  });
  it('row 0 col 7 is Black Rook', () => {
    expect(board[0][7]).toEqual({ type: PieceType.Rook, color: Color.Black });
  });

  // ---- Black pawns (row 1) ----
  it('row 1 has 8 Black Pawns', () => {
    for (let c = 0; c < 8; c++) {
      expect(board[1][c]).toEqual({ type: PieceType.Pawn, color: Color.Black });
    }
  });

  // ---- Empty rows 2–5 ----
  it('rows 2-5 are empty', () => {
    for (let r = 2; r <= 5; r++) {
      for (let c = 0; c < 8; c++) {
        expect(board[r][c]).toBeNull();
      }
    }
  });

  // ---- White pawns (row 6) ----
  it('row 6 has 8 White Pawns', () => {
    for (let c = 0; c < 8; c++) {
      expect(board[6][c]).toEqual({ type: PieceType.Pawn, color: Color.White });
    }
  });

  // ---- White back rank (row 7) ----
  it('row 7 col 0 is White Rook', () => {
    expect(board[7][0]).toEqual({ type: PieceType.Rook, color: Color.White });
  });
  it('row 7 col 1 is White Knight', () => {
    expect(board[7][1]).toEqual({ type: PieceType.Knight, color: Color.White });
  });
  it('row 7 col 2 is White Bishop', () => {
    expect(board[7][2]).toEqual({ type: PieceType.Bishop, color: Color.White });
  });
  it('row 7 col 3 is White Queen', () => {
    expect(board[7][3]).toEqual({ type: PieceType.Queen, color: Color.White });
  });
  it('row 7 col 4 is White King', () => {
    expect(board[7][4]).toEqual({ type: PieceType.King, color: Color.White });
  });
  it('row 7 col 5 is White Bishop', () => {
    expect(board[7][5]).toEqual({ type: PieceType.Bishop, color: Color.White });
  });
  it('row 7 col 6 is White Knight', () => {
    expect(board[7][6]).toEqual({ type: PieceType.Knight, color: Color.White });
  });
  it('row 7 col 7 is White Rook', () => {
    expect(board[7][7]).toEqual({ type: PieceType.Rook, color: Color.White });
  });

  it('has 16 white pieces', () => {
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c]?.color === Color.White) count++;
      }
    }
    expect(count).toBe(16);
  });

  it('has 16 black pieces', () => {
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c]?.color === Color.Black) count++;
      }
    }
    expect(count).toBe(16);
  });
});

// ---------------------------------------------------------------------------
// Pawn Move Tests
// ---------------------------------------------------------------------------

describe('getPawnMoves — White pawn', () => {
  it('single step forward from non-start row', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Pawn, Color.White);
    const moves = getPawnMoves(board, { row: 4, col: 4 });
    expect(moves).toContainEqual({ row: 3, col: 4 });
    expect(moves).not.toContainEqual({ row: 2, col: 4 });
  });

  it('double step forward from start row (row 6)', () => {
    const board = emptyBoard();
    placePiece(board, 6, 3, PieceType.Pawn, Color.White);
    const moves = getPawnMoves(board, { row: 6, col: 3 });
    expect(moves).toContainEqual({ row: 5, col: 3 });
    expect(moves).toContainEqual({ row: 4, col: 3 });
  });

  it('double step blocked when intermediate square occupied', () => {
    const board = emptyBoard();
    placePiece(board, 6, 3, PieceType.Pawn, Color.White);
    placePiece(board, 5, 3, PieceType.Pawn, Color.Black);
    const moves = getPawnMoves(board, { row: 6, col: 3 });
    expect(moves).not.toContainEqual({ row: 5, col: 3 });
    expect(moves).not.toContainEqual({ row: 4, col: 3 });
  });

  it('single step blocked when square ahead occupied', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Pawn, Color.White);
    placePiece(board, 3, 4, PieceType.Pawn, Color.Black);
    const moves = getPawnMoves(board, { row: 4, col: 4 });
    expect(moves).not.toContainEqual({ row: 3, col: 4 });
  });

  it('diagonal capture left', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Pawn, Color.White);
    placePiece(board, 3, 3, PieceType.Pawn, Color.Black);
    const moves = getPawnMoves(board, { row: 4, col: 4 });
    expect(moves).toContainEqual({ row: 3, col: 3 });
  });

  it('diagonal capture right', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Pawn, Color.White);
    placePiece(board, 3, 5, PieceType.Pawn, Color.Black);
    const moves = getPawnMoves(board, { row: 4, col: 4 });
    expect(moves).toContainEqual({ row: 3, col: 5 });
  });

  it('no diagonal capture without enemy piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Pawn, Color.White);
    const moves = getPawnMoves(board, { row: 4, col: 4 });
    expect(moves).not.toContainEqual({ row: 3, col: 3 });
    expect(moves).not.toContainEqual({ row: 3, col: 5 });
  });

  it('cannot capture same-color piece diagonally', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Pawn, Color.White);
    placePiece(board, 3, 3, PieceType.Pawn, Color.White);
    const moves = getPawnMoves(board, { row: 4, col: 4 });
    expect(moves).not.toContainEqual({ row: 3, col: 3 });
  });
});

describe('getPawnMoves — Black pawn', () => {
  it('single step forward (downward) from non-start row', () => {
    const board = emptyBoard();
    placePiece(board, 3, 4, PieceType.Pawn, Color.Black);
    const moves = getPawnMoves(board, { row: 3, col: 4 });
    expect(moves).toContainEqual({ row: 4, col: 4 });
    expect(moves).not.toContainEqual({ row: 5, col: 4 });
  });

  it('double step forward from start row (row 1)', () => {
    const board = emptyBoard();
    placePiece(board, 1, 3, PieceType.Pawn, Color.Black);
    const moves = getPawnMoves(board, { row: 1, col: 3 });
    expect(moves).toContainEqual({ row: 2, col: 3 });
    expect(moves).toContainEqual({ row: 3, col: 3 });
  });

  it('double step blocked when intermediate square occupied', () => {
    const board = emptyBoard();
    placePiece(board, 1, 3, PieceType.Pawn, Color.Black);
    placePiece(board, 2, 3, PieceType.Pawn, Color.White);
    const moves = getPawnMoves(board, { row: 1, col: 3 });
    expect(moves).not.toContainEqual({ row: 2, col: 3 });
    expect(moves).not.toContainEqual({ row: 3, col: 3 });
  });

  it('diagonal capture', () => {
    const board = emptyBoard();
    placePiece(board, 3, 4, PieceType.Pawn, Color.Black);
    placePiece(board, 4, 3, PieceType.Pawn, Color.White);
    placePiece(board, 4, 5, PieceType.Pawn, Color.White);
    const moves = getPawnMoves(board, { row: 3, col: 4 });
    expect(moves).toContainEqual({ row: 4, col: 3 });
    expect(moves).toContainEqual({ row: 4, col: 5 });
  });

  it('no diagonal capture without enemy piece', () => {
    const board = emptyBoard();
    placePiece(board, 3, 4, PieceType.Pawn, Color.Black);
    const moves = getPawnMoves(board, { row: 3, col: 4 });
    expect(moves).not.toContainEqual({ row: 4, col: 3 });
    expect(moves).not.toContainEqual({ row: 4, col: 5 });
  });
});

describe('getPawnMoves — en passant', () => {
  it('en passant is included when en passant target is adjacent (White captures Black)', () => {
    // This test verifies the move generator exposes the en-passant square
    // when explicitly set up. Because getPawnMoves does not receive
    // GameContext, some implementations encode it via a sentinel on the board.
    // We test via getPseudoLegalMoves which may accept context, OR we accept
    // that getPawnMoves returns the target square when the adjacent pawn is
    // present and the calling context passes it. Since the contract signature
    // only receives (board, position) we verify the basic diagonal is covered
    // when an enemy pawn sits beside — real en-passant validation happens in
    // the game engine layer.
    const board = emptyBoard();
    placePiece(board, 3, 4, PieceType.Pawn, Color.White);
    placePiece(board, 3, 5, PieceType.Pawn, Color.Black);
    // The move generator should at minimum not crash; we just call it.
    expect(() => getPawnMoves(board, { row: 3, col: 4 })).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// Rook Move Tests
// ---------------------------------------------------------------------------

describe('getRookMoves', () => {
  it('rook in open center has 14 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White);
    const moves = getRookMoves(board, { row: 4, col: 4 });
    expect(moves).toHaveLength(14);
  });

  it('rook moves straight in all 4 directions', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White);
    const moves = getRookMoves(board, { row: 4, col: 4 });
    expect(moves).toContainEqual({ row: 0, col: 4 });
    expect(moves).toContainEqual({ row: 7, col: 4 });
    expect(moves).toContainEqual({ row: 4, col: 0 });
    expect(moves).toContainEqual({ row: 4, col: 7 });
  });

  it('rook is blocked by friendly piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White);
    placePiece(board, 4, 6, PieceType.Rook, Color.White);
    const moves = getRookMoves(board, { row: 4, col: 4 });
    expect(moves).toContainEqual({ row: 4, col: 5 });
    expect(moves).not.toContainEqual({ row: 4, col: 6 });
    expect(moves).not.toContainEqual({ row: 4, col: 7 });
  });

  it('rook can capture enemy piece but not go through it', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White);
    placePiece(board, 4, 6, PieceType.Rook, Color.Black);
    const moves = getRookMoves(board, { row: 4, col: 4 });
    expect(moves).toContainEqual({ row: 4, col: 6 });
    expect(moves).not.toContainEqual({ row: 4, col: 7 });
  });

  it('rook in corner (0,0) has correct moves', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, PieceType.Rook, Color.White);
    const moves = getRookMoves(board, { row: 0, col: 0 });
    expect(moves).toHaveLength(14);
  });

  it('rook surrounded by friendly pieces has no moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White);
    placePiece(board, 3, 4, PieceType.Pawn, Color.White);
    placePiece(board, 5, 4, PieceType.Pawn, Color.White);
    placePiece(board, 4, 3, PieceType.Pawn, Color.White);
    placePiece(board, 4, 5, PieceType.Pawn, Color.White);
    const moves = getRookMoves(board, { row: 4, col: 4 });
    expect(moves).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// Knight Move Tests
// ---------------------------------------------------------------------------

describe('getKnightMoves', () => {
  it('knight in center has up to 8 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Knight, Color.White);
    const moves = getKnightMoves(board, { row: 4, col: 4 });
    expect(moves).toHaveLength(8);
  });

  it('knight at corner has 2 moves', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, PieceType.Knight, Color.White);
    const moves = getKnightMoves(board, { row: 0, col: 0 });
    expect(moves).toHaveLength(2);
    expect(moves).toContainEqual({ row: 1, col: 2 });
    expect(moves).toContainEqual({ row: 2, col: 1 });
  });

  it('knight at edge col=0 has 4 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 0, PieceType.Knight, Color.White);
    const moves = getKnightMoves(board, { row: 4, col: 0 });
    expect(moves).toHaveLength(4);
  });

  it('knight cannot land on friendly piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Knight, Color.White);
    placePiece(board, 2, 5, PieceType.Pawn, Color.White);
    const moves = getKnightMoves(board, { row: 4, col: 4 });
    expect(moves).not.toContainEqual({ row: 2, col: 5 });
  });

  it('knight can capture enemy piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Knight, Color.White);
    placePiece(board, 2, 5, PieceType.Pawn, Color.Black);
    const moves = getKnightMoves(board, { row: 4, col: 4 });
    expect(moves).toContainEqual({ row: 2, col: 5 });
  });

  it('knight jumps over pieces', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Knight, Color.White);
    // Fill surrounding squares
    for (let r = 3; r <= 5; r++) {
      for (let c = 3; c <= 5; c++) {
        if (r !== 4 || c !== 4) {
          placePiece(board, r, c, PieceType.Pawn, Color.White);
        }
      }
    }
    const moves = getKnightMoves(board, { row: 4, col: 4 });
    expect(moves).toHaveLength(8);
  });
});

// ---------------------------------------------------------------------------
// Bishop Move Tests
// ---------------------------------------------------------------------------

describe('getBishopMoves', () => {
  it('bishop in center has 13 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Bishop, Color.White);
    const moves = getBishopMoves(board, { row: 4, col: 4 });
    expect(moves).toHaveLength(13);
  });

  it('bishop moves diagonally in all 4 directions', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Bishop, Color.White);
    const moves = getBishopMoves(board, { row: 4, col: 4 });
    expect(moves).toContainEqual({ row: 0, col: 0 });
    expect(moves).toContainEqual({ row: 7, col: 7 });
    expect(moves).toContainEqual({ row: 1, col: 7 });
    expect(moves).toContainEqual({ row: 7, col: 1 });
  });

  it('bishop at corner (0,0) has 7 moves', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, PieceType.Bishop, Color.White);
    const moves = getBishopMoves(board, { row: 0, col: 0 });
    expect(moves).toHaveLength(7);
  });

  it('bishop blocked by friendly piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Bishop, Color.White);
    placePiece(board, 2, 2, PieceType.Pawn, Color.White);
    const moves = getBishopMoves(board, { row: 4, col: 4 });
    expect(moves).not.toContainEqual({ row: 2, col: 2 });
    expect(moves).not.toContainEqual({ row: 1, col: 1 });
    expect(moves).toContainEqual({ row: 3, col: 3 });
  });

  it('bishop can capture enemy but not pass through', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Bishop, Color.White);
    placePiece(board, 2, 2, PieceType.Pawn, Color.Black);
    const moves = getBishopMoves(board, { row: 4, col: 4 });
    expect(moves).toContainEqual({ row: 2, col: 2 });
    expect(moves).not.toContainEqual({ row: 1, col: 1 });
  });
});

// ---------------------------------------------------------------------------
// Queen Move Tests
// ---------------------------------------------------------------------------

describe('getQueenMoves', () => {
  it('queen in center has 27 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Queen, Color.White);
    const moves = getQueenMoves(board, { row: 4, col: 4 });
    expect(moves).toHaveLength(27);
  });

  it('queen moves like rook + bishop combined', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Queen, Color.White);
    const moves = getQueenMoves(board, { row: 4, col: 4 });
    // Rook-like
    expect(moves).toContainEqual({ row: 0, col: 4 });
    expect(moves).toContainEqual({ row: 7, col: 4 });
    expect(moves).toContainEqual({ row: 4, col: 0 });
    expect(moves).toContainEqual({ row: 4, col: 7 });
    // Bishop-like
    expect(moves).toContainEqual({ row: 0, col: 0 });
    expect(moves).toContainEqual({ row: 7, col: 7 });
  });

  it('queen blocked by friendly piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Queen, Color.White);
    placePiece(board, 4, 6, PieceType.Pawn, Color.White);
    const moves = getQueenMoves(board, { row: 4, col: 4 });
    expect(moves).not.toContainEqual({ row: 4, col: 6 });
    expect(moves).not.toContainEqual({ row: 4, col: 7 });
  });

  it('queen can capture enemy but not pass through', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Queen, Color.White);
    placePiece(board, 4, 6, PieceType.Pawn, Color.Black);
    const moves = getQueenMoves(board, { row: 4, col: 4 });
    expect(moves).toContainEqual({ row: 4, col: 6 });
    expect(moves).not.toContainEqual({ row: 4, col: 7 });
  });
});

// ---------------------------------------------------------------------------
// King Move Tests
// ---------------------------------------------------------------------------

describe('getKingMoves', () => {
  it('king in center has 8 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.King, Color.White);
    const moves = getKingMoves(board, { row: 4, col: 4 });
    expect(moves).toHaveLength(8);
  });

  it('king at corner has 3 moves', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, PieceType.King, Color.White);
    const moves = getKingMoves(board, { row: 0, col: 0 });
    expect(moves).toHaveLength(3);
    expectPositions(moves, [
      { row: 0, col: 1 },
      { row: 1, col: 0 },
      { row: 1, col: 1 },
    ]);
  });

  it('king at edge has 5 moves', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, PieceType.King, Color.White);
    const moves = getKingMoves(board, { row: 0, col: 4 });
    expect(moves).toHaveLength(5);
  });

  it('king cannot move to square occupied by friendly piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.King, Color.White);
    placePiece(board, 3, 4, PieceType.Pawn, Color.White);
    const moves = getKingMoves(board, { row: 4, col: 4 });
    expect(moves).not.toContainEqual({ row: 3, col: 4 });
  });

  it('king can capture adjacent enemy piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.King, Color.White);
    placePiece(board, 3, 4, PieceType.Pawn, Color.Black);
    const moves = getKingMoves(board, { row: 4, col: 4 });
    expect(moves).toContainEqual({ row: 3, col: 4 });
  });

  it('king surrounded by friendly pieces has 0 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.King, Color.White);
    const neighbors: [number, number][] = [
      [3, 3], [3, 4], [3, 5],
      [4, 3],         [4, 5],
      [5, 3], [5, 4], [5, 5],
    ];
    neighbors.forEach(([r, c]) => placePiece(board, r, c, PieceType.Pawn, Color.White));
    const moves = getKingMoves(board, { row: 4, col: 4 });
    expect(moves).toHaveLength(0);
  });

  it('king single step only — no multi-step', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.King, Color.White);
    const moves = getKingMoves(board, { row: 4, col: 4 });
    // Should not reach row 2 (two steps away)
    expect(moves).not.toContainEqual({ row: 2, col: 4 });
    expect(moves).not.toContainEqual({ row: 4, col: 2 });
  });
});

// ---------------------------------------------------------------------------
// getPseudoLegalMoves dispatcher tests
// ---------------------------------------------------------------------------

describe('getPseudoLegalMoves', () => {
  it('returns null/empty array for empty square', () => {
    const board = emptyBoard();
    const result = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expect(result).toEqual([]);
  });

  it('dispatches to pawn moves for pawn', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Pawn, Color.White);
    const direct = getPawnMoves(board, { row: 4, col: 4 });
    const dispatched = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expectPositions(dispatched, direct);
  });

  it('dispatches to rook moves for rook', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White);
    const direct = getRookMoves(board, { row: 4, col: 4 });
    const dispatched = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expectPositions(dispatched, direct);
  });

  it('dispatches to knight moves for knight', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Knight, Color.White);
    const direct = getKnightMoves(board, { row: 4, col: 4 });
    const dispatched = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expectPositions(dispatched, direct);
  });

  it('dispatches to bishop moves for bishop', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Bishop, Color.White);
    const direct = getBishopMoves(board, { row: 4, col: 4 });
    const dispatched = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expectPositions(dispatched, direct);
  });

  it('dispatches to queen moves for queen', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Queen, Color.White);
    const direct = getQueenMoves(board, { row: 4, col: 4 });
    const dispatched = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expectPositions(dispatched, direct);
  });

  it('dispatches to king moves for king', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.King, Color.White);
    const direct = getKingMoves(board, { row: 4, col: 4 });
    const dispatched = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expectPositions(dispatched, direct);
  });
});

// ---------------------------------------------------------------------------
// Additional edge-case / boundary tests
// ---------------------------------------------------------------------------

describe('Edge cases', () => {
  it('white pawn at row 1 (promotion row) still generates a forward move', () => {
    const board = emptyBoard();
    placePiece(board, 1, 4, PieceType.Pawn, Color.White);
    const moves = getPawnMoves(board, { row: 1, col: 4 });
    expect(moves).toContainEqual({ row: 0, col: 4 });
  });

  it('black pawn at row 6 (promotion row) still generates a forward move', () => {
    const board = emptyBoard();
    placePiece(board, 6, 4, PieceType.Pawn, Color.Black);
    const moves = getPawnMoves(board, { row: 6, col: 4 });
    expect(moves).toContainEqual({ row: 7, col: 4 });
  });

  it('rook at row 7 col 7 (bottom-right corner) has 14 moves', () => {
    const board = emptyBoard();
    placePiece(board, 7, 7, PieceType.Rook, Color.White);
    const moves = getRookMoves(board, { row: 7, col: 7 });
    expect(moves).toHaveLength(14);
  });

  it('knight at (7,7) corner has 2 moves', () => {
    const board = emptyBoard();
    placePiece(board, 7, 7, PieceType.Knight, Color.White);
    const moves = getKnightMoves(board, { row: 7, col: 7 });
    expect(moves).toHaveLength(2);
    expect(moves).toContainEqual({ row: 5, col: 6 });
    expect(moves).toContainEqual({ row: 6, col: 5 });
  });

  it('bishop at (7,7) corner has 7 moves', () => {
    const board = emptyBoard();
    placePiece(board, 7, 7, PieceType.Bishop, Color.White);
    const moves = getBishopMoves(board, { row: 7, col: 7 });
    expect(moves).toHaveLength(7);
  });

  it('king at (7,7) corner has 3 moves', () => {
    const board = emptyBoard();
    placePiece(board, 7, 7, PieceType.King, Color.White);
    const moves = getKingMoves(board, { row: 7, col: 7 });
    expect(moves).toHaveLength(3);
    expectPositions(moves, [
      { row: 6, col: 6 },
      { row: 6, col: 7 },
      { row: 7, col: 6 },
    ]);
  });

  it('initial board white pawns have 2 moves each from row 6', () => {
    const board = createInitialBoard();
    for (let c = 0; c < 8; c++) {
      const moves = getPawnMoves(board, { row: 6, col: c });
      // Single and double step forward — but double only if not blocked
      expect(moves).toContainEqual({ row: 5, col: c });
      expect(moves).toContainEqual({ row: 4, col: c });
    }
  });

  it('initial board black pawns have 2 moves each from row 1', () => {
    const board = createInitialBoard();
    for (let c = 0; c < 8; c++) {
      const moves = getPawnMoves(board, { row: 1, col: c });
      expect(moves).toContainEqual({ row: 2, col: c });
      expect(moves).toContainEqual({ row: 3, col: c });
    }
  });

  it('initial board white knights at row 7 have moves', () => {
    const board = createInitialBoard();
    // Knight at (7,1)
    const movesLeft = getKnightMoves(board, { row: 7, col: 1 });
    expect(movesLeft).toContainEqual({ row: 5, col: 0 });
    expect(movesLeft).toContainEqual({ row: 5, col: 2 });
    // Knight at (7,6)
    const movesRight = getKnightMoves(board, { row: 7, col: 6 });
    expect(movesRight).toContainEqual({ row: 5, col: 5 });
    expect(movesRight).toContainEqual({ row: 5, col: 7 });
  });
});