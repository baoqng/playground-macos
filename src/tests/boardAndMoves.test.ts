// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { Color, PieceType } from '../types';
import type { Piece, Position, BoardState } from '../types';
import { createInitialBoard, createInitialGameState } from '../boardSetup';
import {
  getPseudoLegalMoves,
  getPawnMoves,
  getKnightMoves,
  getBishopMoves,
  getRookMoves,
  getQueenMoves,
} from '../moveGeneration';

// ─── helpers ────────────────────────────────────────────────────────────────

function countPieces(board: BoardState): number {
  let count = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell !== null) count++;
    }
  }
  return count;
}

function getCell(board: BoardState, row: number, col: number): Piece | null {
  return board[row][col];
}

function movesToSquares(moves: ReturnType<typeof getPseudoLegalMoves>): string[] {
  return moves.map((m) => `${m.to.row},${m.to.col}`);
}

// ─── Board Setup ─────────────────────────────────────────────────────────────

describe('Initial board setup', () => {
  it('has exactly 32 pieces', () => {
    const board = createInitialBoard();
    expect(countPieces(board)).toBe(32);
  });

  it('is an 8×8 grid', () => {
    const board = createInitialBoard();
    expect(board.length).toBe(8);
    for (const row of board) {
      expect(row.length).toBe(8);
    }
  });

  it('rows 2-5 are empty', () => {
    const board = createInitialBoard();
    for (let r = 2; r <= 5; r++) {
      for (let c = 0; c < 8; c++) {
        expect(getCell(board, r, c)).toBeNull();
      }
    }
  });

  // ── Black pieces (rows 0-1) ──────────────────────────────────────────────

  it('Black pawns are on row 1', () => {
    const board = createInitialBoard();
    for (let c = 0; c < 8; c++) {
      const piece = getCell(board, 1, c);
      expect(piece).not.toBeNull();
      expect(piece!.color).toBe(Color.Black);
      expect(piece!.type).toBe(PieceType.Pawn);
    }
  });

  it('Black back rank is on row 0 in correct order', () => {
    const board = createInitialBoard();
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
    for (let c = 0; c < 8; c++) {
      const piece = getCell(board, 0, c);
      expect(piece).not.toBeNull();
      expect(piece!.color).toBe(Color.Black);
      expect(piece!.type).toBe(expected[c]);
    }
  });

  // ── White pieces (rows 6-7) ──────────────────────────────────────────────

  it('White pawns are on row 6', () => {
    const board = createInitialBoard();
    for (let c = 0; c < 8; c++) {
      const piece = getCell(board, 6, c);
      expect(piece).not.toBeNull();
      expect(piece!.color).toBe(Color.White);
      expect(piece!.type).toBe(PieceType.Pawn);
    }
  });

  it('White back rank is on row 7 in correct order', () => {
    const board = createInitialBoard();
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
    for (let c = 0; c < 8; c++) {
      const piece = getCell(board, 7, c);
      expect(piece).not.toBeNull();
      expect(piece!.color).toBe(Color.White);
      expect(piece!.type).toBe(expected[c]);
    }
  });

  // ── GameState ────────────────────────────────────────────────────────────

  it('createInitialGameState starts with White to move', () => {
    const state = createInitialGameState();
    expect(state.turn).toBe(Color.White);
  });

  it('createInitialGameState has empty move history', () => {
    const state = createInitialGameState();
    expect(state.moveHistory).toHaveLength(0);
  });

  it('createInitialGameState has empty capturedPieces', () => {
    const state = createInitialGameState();
    expect(state.capturedPieces).toHaveLength(0);
  });

  it('createInitialGameState has all castling rights enabled', () => {
    const state = createInitialGameState();
    expect(state.castlingRights.whiteKingside).toBe(true);
    expect(state.castlingRights.whiteQueenside).toBe(true);
    expect(state.castlingRights.blackKingside).toBe(true);
    expect(state.castlingRights.blackQueenside).toBe(true);
  });

  it('createInitialGameState has no en passant target', () => {
    const state = createInitialGameState();
    expect(state.enPassantTarget).toBeNull();
  });
});

// ─── Pawn Move Generation ────────────────────────────────────────────────────

describe('Pawn move generation', () => {
  it('White pawn on row 6 can move to row 5 (single step)', () => {
    const board = createInitialBoard();
    // White pawn at row 6, col 4
    const pos: Position = { row: 6, col: 4 };
    const moves = getPawnMoves(board, pos, Color.White);
    const squares = movesToSquares(moves);
    expect(squares).toContain('5,4');
  });

  it('White pawn on row 6 can move to row 4 (double step)', () => {
    const board = createInitialBoard();
    const pos: Position = { row: 6, col: 4 };
    const moves = getPawnMoves(board, pos, Color.White);
    const squares = movesToSquares(moves);
    expect(squares).toContain('4,4');
  });

  it('White pawn on row 6 has exactly 2 moves from start', () => {
    const board = createInitialBoard();
    const pos: Position = { row: 6, col: 4 };
    const moves = getPawnMoves(board, pos, Color.White);
    expect(moves.length).toBe(2);
  });

  it('Black pawn on row 1 can move to row 2 (single step)', () => {
    const board = createInitialBoard();
    const pos: Position = { row: 1, col: 4 };
    const moves = getPawnMoves(board, pos, Color.Black);
    const squares = movesToSquares(moves);
    expect(squares).toContain('2,4');
  });

  it('Black pawn on row 1 can move to row 3 (double step)', () => {
    const board = createInitialBoard();
    const pos: Position = { row: 1, col: 4 };
    const moves = getPawnMoves(board, pos, Color.Black);
    const squares = movesToSquares(moves);
    expect(squares).toContain('3,4');
  });

  it('Black pawn on row 1 has exactly 2 moves from start', () => {
    const board = createInitialBoard();
    const pos: Position = { row: 1, col: 4 };
    const moves = getPawnMoves(board, pos, Color.Black);
    expect(moves.length).toBe(2);
  });

  it('White pawn cannot move forward if blocked', () => {
    const board = createInitialBoard();
    // Place a Black piece directly in front of a White pawn
    board[5][4] = { type: PieceType.Pawn, color: Color.Black };
    const pos: Position = { row: 6, col: 4 };
    const moves = getPawnMoves(board, pos, Color.White);
    expect(moves.length).toBe(0);
  });

  it('White pawn cannot double-step if single-step is blocked', () => {
    const board = createInitialBoard();
    board[5][3] = { type: PieceType.Pawn, color: Color.Black };
    const pos: Position = { row: 6, col: 3 };
    const moves = getPawnMoves(board, pos, Color.White);
    expect(moves.length).toBe(0);
  });

  it('White pawn captures diagonally', () => {
    const board = createInitialBoard();
    // Clear row 5 col 3 so pawn at 6,4 can be tested in isolation;
    // place enemy on diagonal
    board[5][3] = { type: PieceType.Pawn, color: Color.Black };
    board[5][5] = { type: PieceType.Pawn, color: Color.Black };
    const pos: Position = { row: 6, col: 4 };
    const moves = getPawnMoves(board, pos, Color.White);
    const squares = movesToSquares(moves);
    expect(squares).toContain('5,3');
    expect(squares).toContain('5,5');
  });

  it('White pawn does not capture friendly pieces diagonally', () => {
    const board = createInitialBoard();
    board[5][3] = { type: PieceType.Pawn, color: Color.White };
    board[5][5] = { type: PieceType.Pawn, color: Color.White };
    const pos: Position = { row: 6, col: 4 };
    const moves = getPawnMoves(board, pos, Color.White);
    const squares = movesToSquares(moves);
    expect(squares).not.toContain('5,3');
    expect(squares).not.toContain('5,5');
  });

  it('Black pawn captures diagonally', () => {
    const board = createInitialBoard();
    board[2][3] = { type: PieceType.Pawn, color: Color.White };
    board[2][5] = { type: PieceType.Pawn, color: Color.White };
    const pos: Position = { row: 1, col: 4 };
    const moves = getPawnMoves(board, pos, Color.Black);
    const squares = movesToSquares(moves);
    expect(squares).toContain('2,3');
    expect(squares).toContain('2,5');
  });

  it('White pawn not on start row has only 1 forward move', () => {
    const board = createInitialBoard();
    // Clear a path and place pawn in the middle
    board[6][4] = null;
    board[4][4] = { type: PieceType.Pawn, color: Color.White };
    const pos: Position = { row: 4, col: 4 };
    const moves = getPawnMoves(board, pos, Color.White);
    // Should only get 1 move (single step forward), no double step
    const squares = movesToSquares(moves);
    expect(squares).toContain('3,4');
    expect(squares).not.toContain('2,4');
  });
});

// ─── Knight Move Generation ──────────────────────────────────────────────────

describe('Knight move generation', () => {
  it('White knight at g1 (row 7, col 6) has 2 moves from start', () => {
    const board = createInitialBoard();
    const pos: Position = { row: 7, col: 6 };
    const moves = getKnightMoves(board, pos, Color.White);
    // Can go to f3 (row5,col5) and h3 (row5,col7)
    expect(moves.length).toBe(2);
  });

  it('White knight at g1 moves to correct squares', () => {
    const board = createInitialBoard();
    const pos: Position = { row: 7, col: 6 };
    const moves = getKnightMoves(board, pos, Color.White);
    const squares = movesToSquares(moves);
    expect(squares).toContain('5,5');
    expect(squares).toContain('5,7');
  });

  it('White knight at b1 (row 7, col 1) has 2 moves from start', () => {
    const board = createInitialBoard();
    const pos: Position = { row: 7, col: 1 };
    const moves = getKnightMoves(board, pos, Color.White);
    expect(moves.length).toBe(2);
    const squares = movesToSquares(moves);
    expect(squares).toContain('5,0');
    expect(squares).toContain('5,2');
  });

  it('Knight in center has up to 8 moves', () => {
    const board = createInitialBoard();
    // Clear center and place knight
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        board[r][c] = null;
      }
    }
    board[4][4] = { type: PieceType.Knight, color: Color.White };
    const pos: Position = { row: 4, col: 4 };
    const moves = getKnightMoves(board, pos, Color.White);
    expect(moves.length).toBe(8);
  });

  it('Knight does not capture friendly pieces', () => {
    const board = createInitialBoard();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        board[r][c] = null;
      }
    }
    board[4][4] = { type: PieceType.Knight, color: Color.White };
    // Block some squares with friendly pieces
    board[2][3] = { type: PieceType.Pawn, color: Color.White };
    board[2][5] = { type: PieceType.Pawn, color: Color.White };
    const pos: Position = { row: 4, col: 4 };
    const moves = getKnightMoves(board, pos, Color.White);
    const squares = movesToSquares(moves);
    expect(squares).not.toContain('2,3');
    expect(squares).not.toContain('2,5');
    // Other squares still reachable
    expect(moves.length).toBe(6);
  });

  it('Knight can capture enemy pieces', () => {
    const board = createInitialBoard();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        board[r][c] = null;
      }
    }
    board[4][4] = { type: PieceType.Knight, color: Color.White };
    board[2][3] = { type: PieceType.Pawn, color: Color.Black };
    const pos: Position = { row: 4, col: 4 };
    const moves = getKnightMoves(board, pos, Color.White);
    const squares = movesToSquares(moves);
    expect(squares).toContain('2,3');
  });
});

// ─── Bishop Move Generation ──────────────────────────────────────────────────

describe('Bishop move generation', () => {
  it('Bishop blocked by own pawns at start has 0 moves', () => {
    const board = createInitialBoard();
    // c1 bishop at row 7, col 2
    const pos: Position = { row: 7, col: 2 };
    const moves = getBishopMoves(board, pos, Color.White);
    expect(moves.length).toBe(0);
  });

  it('Bishop slides diagonally on empty board', () => {
    const board = createInitialBoard();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        board[r][c] = null;
      }
    }
    board[4][4] = { type: PieceType.Bishop, color: Color.White };
    const pos: Position = { row: 4, col: 4 };
    const moves = getBishopMoves(board, pos, Color.White);
    // 4 diagonals: NW(4), NE(3), SW(3), SE(3) = 13 squares
    expect(moves.length).toBe(13);
  });

  it('Bishop is blocked by friendly pieces', () => {
    const board = createInitialBoard();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        board[r][c] = null;
      }
    }
    board[4][4] = { type: PieceType.Bishop, color: Color.White };
    board[2][2] = { type: PieceType.Pawn, color: Color.White };
    const pos: Position = { row: 4, col: 4 };
    const moves = getBishopMoves(board, pos, Color.White);
    const squares = movesToSquares(moves);
    // Cannot reach 2,2 or 1,1 or 0,0
    expect(squares).not.toContain('2,2');
    expect(squares).not.toContain('1,1');
    expect(squares).not.toContain('0,0');
    // Can reach 3,3
    expect(squares).toContain('3,3');
  });

  it('Bishop can capture enemy pieces and stops there', () => {
    const board = createInitialBoard();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        board[r][c] = null;
      }
    }
    board[4][4] = { type: PieceType.Bishop, color: Color.White };
    board[2][2] = { type: PieceType.Pawn, color: Color.Black };
    const pos: Position = { row: 4, col: 4 };
    const moves = getBishopMoves(board, pos, Color.White);
    const squares = movesToSquares(moves);
    // Can capture 2,2
    expect(squares).toContain('2,2');
    // Cannot go beyond
    expect(squares).not.toContain('1,1');
    expect(squares).not.toContain('0,0');
  });

  it('Bishop moves only diagonally', () => {
    const board = createInitialBoard();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        board[r][c] = null;
      }
    }
    board[4][4] = { type: PieceType.Bishop, color: Color.White };
    const pos: Position = { row: 4, col: 4 };
    const moves = getBishopMoves(board, pos, Color.White);
    for (const move of moves) {
      const dr = Math.abs(move.to.row - move.from.row);
      const dc = Math.abs(move.to.col - move.from.col);
      expect(dr).toBe(dc);
      expect(dr).toBeGreaterThan(0);
    }
  });
});

// ─── Rook Move Generation ────────────────────────────────────────────────────

describe('Rook move generation', () => {
  it('Rook blocked at start has 0 moves', () => {
    const board = createInitialBoard();
    const pos: Position = { row: 7, col: 0 };
    const moves = getRookMoves(board, pos, Color.White);
    expect(moves.length).toBe(0);
  });

  it('Rook slides orthogonally on empty board', () => {
    const board = createInitialBoard();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        board[r][c] = null;
      }
    }
    board[4][4] = { type: PieceType.Rook, color: Color.White };
    const pos: Position = { row: 4, col: 4 };
    const moves = getRookMoves(board, pos, Color.White);
    // 7 up + 7 down but bounded: 4 up + 3 down + 4 left + 3 right = 14
    expect(moves.length).toBe(14);
  });

  it('Rook moves only orthogonally', () => {
    const board = createInitialBoard();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        board[r][c] = null;
      }
    }
    board[4][4] = { type: PieceType.Rook, color: Color.White };
    const pos: Position = { row: 4, col: 4 };
    const moves = getRookMoves(board, pos, Color.White);
    for (const move of moves) {
      const dr = Math.abs(move.to.row - move.from.row);
      const dc = Math.abs(move.to.col - move.from.col);
      // Either row changes or col changes, not both
      const orthogonal = (dr === 0 && dc > 0) || (dr > 0 && dc === 0);
      expect(orthogonal).toBe(true);
    }
  });

  it('Rook is blocked by friendly pieces', () => {
    const board = createInitialBoard();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        board[r][c] = null;
      }
    }
    board[4][4] = { type: PieceType.Rook, color: Color.White };
    board[4][2] = { type: PieceType.Pawn, color: Color.White };
    const pos: Position = { row: 4, col: 4 };
    const moves = getRookMoves(board, pos, Color.White);
    const squares = movesToSquares(moves);
    // Can reach 4,3 but not 4,2 or 4,1 or 4,0
    expect(squares).toContain('4,3');
    expect(squares).not.toContain('4,2');
    expect(squares).not.toContain('4,1');
    expect(squares).not.toContain('4,0');
  });

  it('Rook can capture enemy pieces and stops there', () => {
    const board = createInitialBoard();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        board[r][c] = null;
      }
    }
    board[4][4] = { type: PieceType.Rook, color: Color.White };
    board[4][2] = { type: PieceType.Pawn, color: Color.Black };
    const pos: Position = { row: 4, col: 4 };
    const moves = getRookMoves(board, pos, Color.White);
    const squares = movesToSquares(moves);
    expect(squares).toContain('4,2');
    expect(squares).not.toContain('4,1');
    expect(squares).not.toContain('4,0');
  });
});

// ─── Queen Move Generation ───────────────────────────────────────────────────

describe('Queen move generation', () => {
  it('Queen blocked at start has 0 moves', () => {
    const board = createInitialBoard();
    // White queen at row 7, col 3
    const pos: Position = { row: 7, col: 3 };
    const moves = getQueenMoves(board, pos, Color.White);
    expect(moves.length).toBe(0);
  });

  it('Queen on empty board has bishop + rook moves combined', () => {
    const board = createInitialBoard();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        board[r][c] = null;
      }
    }
    board[4][4] = { type: PieceType.Queen, color: Color.White };
    const pos: Position = { row: 4, col: 4 };
    const moves = getQueenMoves(board, pos, Color.White);
    // 13 diagonal + 14 orthogonal = 27
    expect(moves.length).toBe(27);
  });

  it('Queen moves include diagonals and orthogonals', () => {
    const board = createInitialBoard();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        board[r][c] = null;
      }
    }
    board[4][4] = { type: PieceType.Queen, color: Color.White };
    const pos: Position = { row: 4, col: 4 };
    const moves = getQueenMoves(board, pos, Color.White);
    const squares = movesToSquares(moves);
    // Orthogonal squares
    expect(squares).toContain('0,4');
    expect(squares).toContain('7,4');
    expect(squares).toContain('4,0');
    expect(squares).toContain('4,7');
    // Diagonal squares
    expect(squares).toContain('0,0');
    expect(squares).toContain('1,7');
    expect(squares).toContain('7,7');
    expect(squares).toContain('7,1');
  });

  it('Queen is blocked by friendly pieces', () => {
    const board = createInitialBoard();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        board[r][c] = null;
      }
    }
    board[4][4] = { type: PieceType.Queen, color: Color.White };
    board[4][6] = { type: PieceType.Pawn, color: Color.White };
    const pos: Position = { row: 4, col: 4 };
    const moves = getQueenMoves(board, pos, Color.White);
    const squares = movesToSquares(moves);
    expect(squares).toContain('4,5');
    expect(squares).not.toContain('4,6');
    expect(squares).not.toContain('4,7');
  });
});

// ─── getPseudoLegalMoves ─────────────────────────────────────────────────────

describe('getPseudoLegalMoves', () => {
  it('returns empty array for empty square', () => {
    const board = createInitialBoard();
    const pos: Position = { row: 4, col: 4 };
    const moves = getPseudoLegalMoves(board, pos);
    expect(moves).toHaveLength(0);
  });

  it('returns pawn moves for a pawn', () => {
    const board = createInitialBoard();
    const pos: Position = { row: 6, col: 0 };
    const moves = getPseudoLegalMoves(board, pos);
    expect(moves.length).toBeGreaterThan(0);
    const squares = movesToSquares(moves);
    expect(squares).toContain('5,0');
    expect(squares).toContain('4,0');
  });

  it('returns knight moves for a knight', () => {
    const board = createInitialBoard();
    const pos: Position = { row: 7, col: 1 };
    const moves = getPseudoLegalMoves(board, pos);
    expect(moves.length).toBe(2);
  });

  it('returns 0 moves for bishop blocked at start', () => {
    const board = createInitialBoard();
    const pos: Position = { row: 7, col: 2 };
    const moves = getPseudoLegalMoves(board, pos);
    expect(moves.length).toBe(0);
  });
});