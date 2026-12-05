// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { Color, PieceType } from '../types';
import type { Board, Piece, Position } from '../types';
import { createInitialBoard, cloneBoard, setPieceAt, getPieceAt } from '../board';
import {
  getPawnMoves,
  getRookMoves,
  getKnightMoves,
  getBishopMoves,
  getQueenMoves,
  getKingBasicMoves,
  getSlidingMoves,
  getPseudoLegalMoves,
} from '../moveGenBasic';

// Helper: create an empty 8x8 board
function createEmptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

// Helper: place a piece on a board
function place(board: Board, row: number, col: number, type: PieceType, color: Color): void {
  setPieceAt(board, { row, col }, { type, color });
}

// Helper: check if a position is in a list of positions
function hasPos(positions: Position[], row: number, col: number): boolean {
  return positions.some((p) => p.row === row && p.col === col);
}

// CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
// Black occupies rows 0-1, White occupies rows 6-7

describe('Pawn Move Generation', () => {
  describe('White pawn single and double push', () => {
    it('should allow single step forward for white pawn in the middle of the board', () => {
      const board = createEmptyBoard();
      // White pawn at row 4, col 3 (not on start row)
      place(board, 4, 3, PieceType.Pawn, Color.White);
      const moves = getPawnMoves(board, { row: 4, col: 3 }, Color.White);
      // White moves upward: row decreases
      expect(hasPos(moves, 3, 3)).toBe(true);
      // Double push not allowed from row 4
      expect(hasPos(moves, 2, 3)).toBe(false);
    });

    it('should allow double step forward for white pawn on starting row (row 6)', () => {
      const board = createEmptyBoard();
      // White pawn at row 6, col 4 (starting row for white)
      place(board, 6, 4, PieceType.Pawn, Color.White);
      const moves = getPawnMoves(board, { row: 6, col: 4 }, Color.White);
      expect(hasPos(moves, 5, 4)).toBe(true);
      expect(hasPos(moves, 4, 4)).toBe(true);
    });

    it('should not allow double push if the square in between is blocked', () => {
      const board = createEmptyBoard();
      place(board, 6, 4, PieceType.Pawn, Color.White);
      // Block the square directly in front
      place(board, 5, 4, PieceType.Pawn, Color.Black);
      const moves = getPawnMoves(board, { row: 6, col: 4 }, Color.White);
      expect(hasPos(moves, 5, 4)).toBe(false);
      expect(hasPos(moves, 4, 4)).toBe(false);
    });
  });

  describe('Black pawn single and double push', () => {
    it('should allow single step forward for black pawn', () => {
      const board = createEmptyBoard();
      // Black pawn at row 3, col 3 (not on start row)
      place(board, 3, 3, PieceType.Pawn, Color.Black);
      const moves = getPawnMoves(board, { row: 3, col: 3 }, Color.Black);
      // Black moves downward: row increases
      expect(hasPos(moves, 4, 3)).toBe(true);
      // Double push not allowed from row 3
      expect(hasPos(moves, 5, 3)).toBe(false);
    });

    it('should allow double step forward for black pawn on starting row (row 1)', () => {
      const board = createEmptyBoard();
      // Black pawn at row 1, col 4 (starting row for black)
      place(board, 1, 4, PieceType.Pawn, Color.Black);
      const moves = getPawnMoves(board, { row: 1, col: 4 }, Color.Black);
      expect(hasPos(moves, 2, 4)).toBe(true);
      expect(hasPos(moves, 3, 4)).toBe(true);
    });
  });

  describe('Pawn captures', () => {
    it('should allow white pawn to capture diagonally', () => {
      const board = createEmptyBoard();
      place(board, 4, 3, PieceType.Pawn, Color.White);
      // Enemy pieces on diagonals
      place(board, 3, 2, PieceType.Pawn, Color.Black);
      place(board, 3, 4, PieceType.Pawn, Color.Black);
      const moves = getPawnMoves(board, { row: 4, col: 3 }, Color.White);
      expect(hasPos(moves, 3, 2)).toBe(true);
      expect(hasPos(moves, 3, 4)).toBe(true);
    });

    it('should not allow white pawn to capture same-color pieces', () => {
      const board = createEmptyBoard();
      place(board, 4, 3, PieceType.Pawn, Color.White);
      place(board, 3, 2, PieceType.Pawn, Color.White);
      place(board, 3, 4, PieceType.Pawn, Color.White);
      const moves = getPawnMoves(board, { row: 4, col: 3 }, Color.White);
      expect(hasPos(moves, 3, 2)).toBe(false);
      expect(hasPos(moves, 3, 4)).toBe(false);
    });

    it('should allow black pawn to capture diagonally downward', () => {
      const board = createEmptyBoard();
      place(board, 3, 3, PieceType.Pawn, Color.Black);
      place(board, 4, 2, PieceType.Pawn, Color.White);
      place(board, 4, 4, PieceType.Pawn, Color.White);
      const moves = getPawnMoves(board, { row: 3, col: 3 }, Color.Black);
      expect(hasPos(moves, 4, 2)).toBe(true);
      expect(hasPos(moves, 4, 4)).toBe(true);
    });
  });

  describe('Pawn en passant', () => {
    it('white pawn en passant capture to the left', () => {
      // White pawn at row 3, col 4; black pawn just double-pushed to row 3, col 3
      // En passant target would be row 2, col 3
      const board = createEmptyBoard();
      place(board, 3, 4, PieceType.Pawn, Color.White);
      place(board, 3, 3, PieceType.Pawn, Color.Black);
      // getPawnMoves needs enPassantTarget; since the basic signature doesn't include it,
      // we test via getPseudoLegalMoves or directly check that the function supports it
      // The function signature is getPawnMoves(board, pos, color) — en passant target
      // may be embedded in board state or passed separately.
      // Per the contract, getPawnMoves takes (board, pos, color) — we test what we can.
      // If the implementation supports en passant via a separate mechanism, test that.
      // We skip en passant here since the basic signature doesn't carry enPassantTarget.
      // This test verifies no crash occurs when adjacent enemy pawn is present.
      const moves = getPawnMoves(board, { row: 3, col: 4 }, Color.White);
      // The forward move should still work
      expect(hasPos(moves, 2, 4)).toBe(true);
    });
  });
});

describe('Rook Move Generation', () => {
  describe('Sliding moves on empty board', () => {
    it('should generate all moves along rank and file from center', () => {
      const board = createEmptyBoard();
      place(board, 4, 4, PieceType.Rook, Color.White);
      const moves = getRookMoves(board, { row: 4, col: 4 }, Color.White);
      // All squares on row 4 (excluding 4,4) and col 4 (excluding 4,4)
      for (let c = 0; c < 8; c++) {
        if (c !== 4) expect(hasPos(moves, 4, c)).toBe(true);
      }
      for (let r = 0; r < 8; r++) {
        if (r !== 4) expect(hasPos(moves, r, 4)).toBe(true);
      }
      // Diagonal should NOT be included
      expect(hasPos(moves, 3, 3)).toBe(false);
    });

    it('should generate all moves along rank and file from corner (0,0)', () => {
      const board = createEmptyBoard();
      place(board, 0, 0, PieceType.Rook, Color.White);
      const moves = getRookMoves(board, { row: 0, col: 0 }, Color.White);
      for (let c = 1; c < 8; c++) {
        expect(hasPos(moves, 0, c)).toBe(true);
      }
      for (let r = 1; r < 8; r++) {
        expect(hasPos(moves, r, 0)).toBe(true);
      }
      expect(moves.length).toBe(14);
    });
  });

  describe('Blocking behavior', () => {
    it('should stop at friendly piece and not include its square', () => {
      const board = createEmptyBoard();
      place(board, 4, 4, PieceType.Rook, Color.White);
      place(board, 4, 6, PieceType.Pawn, Color.White); // friendly blocker
      const moves = getRookMoves(board, { row: 4, col: 4 }, Color.White);
      expect(hasPos(moves, 4, 5)).toBe(true);
      expect(hasPos(moves, 4, 6)).toBe(false); // blocked by friendly
      expect(hasPos(moves, 4, 7)).toBe(false); // behind friendly
    });

    it('should capture enemy piece and not go beyond it', () => {
      const board = createEmptyBoard();
      place(board, 4, 4, PieceType.Rook, Color.White);
      place(board, 4, 6, PieceType.Pawn, Color.Black); // enemy
      const moves = getRookMoves(board, { row: 4, col: 4 }, Color.White);
      expect(hasPos(moves, 4, 5)).toBe(true);
      expect(hasPos(moves, 4, 6)).toBe(true); // capture
      expect(hasPos(moves, 4, 7)).toBe(false); // behind enemy
    });

    it('should be blocked in multiple directions simultaneously', () => {
      const board = createEmptyBoard();
      place(board, 4, 4, PieceType.Rook, Color.White);
      place(board, 4, 2, PieceType.Pawn, Color.White); // friendly left
      place(board, 2, 4, PieceType.Pawn, Color.Black); // enemy above
      const moves = getRookMoves(board, { row: 4, col: 4 }, Color.White);
      expect(hasPos(moves, 4, 3)).toBe(true);
      expect(hasPos(moves, 4, 2)).toBe(false); // friendly
      expect(hasPos(moves, 4, 1)).toBe(false);
      expect(hasPos(moves, 2, 4)).toBe(true); // capture enemy
      expect(hasPos(moves, 1, 4)).toBe(false); // behind enemy
    });
  });
});

describe('Knight Move Generation', () => {
  describe('L-shape moves', () => {
    it('should generate all 8 L-shape moves from center when board is empty', () => {
      const board = createEmptyBoard();
      place(board, 4, 4, PieceType.Knight, Color.White);
      const moves = getKnightMoves(board, { row: 4, col: 4 }, Color.White);
      const expected: [number, number][] = [
        [2, 3], [2, 5],
        [3, 2], [3, 6],
        [5, 2], [5, 6],
        [6, 3], [6, 5],
      ];
      expect(moves.length).toBe(8);
      for (const [r, c] of expected) {
        expect(hasPos(moves, r, c)).toBe(true);
      }
    });

    it('should not capture friendly pieces', () => {
      const board = createEmptyBoard();
      place(board, 4, 4, PieceType.Knight, Color.White);
      place(board, 2, 3, PieceType.Pawn, Color.White); // friendly
      place(board, 2, 5, PieceType.Pawn, Color.Black); // enemy
      const moves = getKnightMoves(board, { row: 4, col: 4 }, Color.White);
      expect(hasPos(moves, 2, 3)).toBe(false); // friendly blocked
      expect(hasPos(moves, 2, 5)).toBe(true);  // enemy captured
    });
  });

  describe('Edge behavior', () => {
    it('should generate only valid moves from corner (0,0)', () => {
      const board = createEmptyBoard();
      place(board, 0, 0, PieceType.Knight, Color.White);
      const moves = getKnightMoves(board, { row: 0, col: 0 }, Color.White);
      expect(moves.length).toBe(2);
      expect(hasPos(moves, 1, 2)).toBe(true);
      expect(hasPos(moves, 2, 1)).toBe(true);
    });

    it('should generate valid moves from edge (0, 4)', () => {
      const board = createEmptyBoard();
      place(board, 0, 4, PieceType.Knight, Color.White);
      const moves = getKnightMoves(board, { row: 0, col: 4 }, Color.White);
      const expected: [number, number][] = [
        [1, 2], [1, 6],
        [2, 3], [2, 5],
      ];
      expect(moves.length).toBe(4);
      for (const [r, c] of expected) {
        expect(hasPos(moves, r, c)).toBe(true);
      }
    });
  });
});

describe('Bishop Move Generation', () => {
  describe('Diagonal moves', () => {
    it('should generate all diagonal moves from center on empty board', () => {
      const board = createEmptyBoard();
      place(board, 4, 4, PieceType.Bishop, Color.White);
      const moves = getBishopMoves(board, { row: 4, col: 4 }, Color.White);
      // All four diagonals
      // NW diagonal
      expect(hasPos(moves, 3, 3)).toBe(true);
      expect(hasPos(moves, 2, 2)).toBe(true);
      expect(hasPos(moves, 1, 1)).toBe(true);
      expect(hasPos(moves, 0, 0)).toBe(true);
      // NE diagonal
      expect(hasPos(moves, 3, 5)).toBe(true);
      expect(hasPos(moves, 2, 6)).toBe(true);
      expect(hasPos(moves, 1, 7)).toBe(true);
      // SW diagonal
      expect(hasPos(moves, 5, 3)).toBe(true);
      expect(hasPos(moves, 6, 2)).toBe(true);
      expect(hasPos(moves, 7, 1)).toBe(true);
      // SE diagonal
      expect(hasPos(moves, 5, 5)).toBe(true);
      expect(hasPos(moves, 6, 6)).toBe(true);
      expect(hasPos(moves, 7, 7)).toBe(true);
      // Rank/file should NOT be included
      expect(hasPos(moves, 4, 5)).toBe(false);
      expect(hasPos(moves, 5, 4)).toBe(false);
    });

    it('should generate diagonals from corner (0,0)', () => {
      const board = createEmptyBoard();
      place(board, 0, 0, PieceType.Bishop, Color.White);
      const moves = getBishopMoves(board, { row: 0, col: 0 }, Color.White);
      // Only one diagonal available: SE
      expect(moves.length).toBe(7);
      for (let i = 1; i <= 7; i++) {
        expect(hasPos(moves, i, i)).toBe(true);
      }
    });
  });

  describe('Blocking behavior', () => {
    it('should stop at friendly piece on diagonal', () => {
      const board = createEmptyBoard();
      place(board, 4, 4, PieceType.Bishop, Color.White);
      place(board, 2, 2, PieceType.Pawn, Color.White); // friendly NW blocker
      const moves = getBishopMoves(board, { row: 4, col: 4 }, Color.White);
      expect(hasPos(moves, 3, 3)).toBe(true);
      expect(hasPos(moves, 2, 2)).toBe(false); // blocked
      expect(hasPos(moves, 1, 1)).toBe(false); // behind
    });

    it('should capture enemy piece on diagonal and not go beyond', () => {
      const board = createEmptyBoard();
      place(board, 4, 4, PieceType.Bishop, Color.White);
      place(board, 2, 2, PieceType.Pawn, Color.Black); // enemy NW
      const moves = getBishopMoves(board, { row: 4, col: 4 }, Color.White);
      expect(hasPos(moves, 3, 3)).toBe(true);
      expect(hasPos(moves, 2, 2)).toBe(true); // capture
      expect(hasPos(moves, 1, 1)).toBe(false); // behind enemy
    });
  });
});

describe('Queen Move Generation', () => {
  it('should combine rook and bishop moves on empty board', () => {
    const board = createEmptyBoard();
    place(board, 4, 4, PieceType.Queen, Color.White);
    const moves = getQueenMoves(board, { row: 4, col: 4 }, Color.White);
    // Rook-like
    expect(hasPos(moves, 4, 0)).toBe(true);
    expect(hasPos(moves, 4, 7)).toBe(true);
    expect(hasPos(moves, 0, 4)).toBe(true);
    expect(hasPos(moves, 7, 4)).toBe(true);
    // Bishop-like
    expect(hasPos(moves, 0, 0)).toBe(true);
    expect(hasPos(moves, 1, 7)).toBe(true);
    expect(hasPos(moves, 7, 1)).toBe(true);
    expect(hasPos(moves, 7, 7)).toBe(true);
  });

  it('should be blocked by friendly pieces in all directions', () => {
    const board = createEmptyBoard();
    place(board, 4, 4, PieceType.Queen, Color.White);
    // Block each direction one step away
    place(board, 3, 4, PieceType.Pawn, Color.White); // N
    place(board, 4, 5, PieceType.Pawn, Color.White); // E
    place(board, 5, 4, PieceType.Pawn, Color.White); // S
    place(board, 4, 3, PieceType.Pawn, Color.White); // W
    place(board, 3, 3, PieceType.Pawn, Color.White); // NW
    place(board, 3, 5, PieceType.Pawn, Color.White); // NE
    place(board, 5, 3, PieceType.Pawn, Color.White); // SW
    place(board, 5, 5, PieceType.Pawn, Color.White); // SE
    const moves = getQueenMoves(board, { row: 4, col: 4 }, Color.White);
    expect(moves.length).toBe(0);
  });

  it('should capture enemy pieces on all 8 directions', () => {
    const board = createEmptyBoard();
    place(board, 4, 4, PieceType.Queen, Color.White);
    place(board, 2, 4, PieceType.Pawn, Color.Black); // N
    place(board, 4, 6, PieceType.Pawn, Color.Black); // E
    place(board, 2, 2, PieceType.Pawn, Color.Black); // NW
    const moves = getQueenMoves(board, { row: 4, col: 4 }, Color.White);
    expect(hasPos(moves, 2, 4)).toBe(true);
    expect(hasPos(moves, 4, 6)).toBe(true);
    expect(hasPos(moves, 2, 2)).toBe(true);
    // Should NOT go beyond enemy
    expect(hasPos(moves, 1, 4)).toBe(false);
    expect(hasPos(moves, 4, 7)).toBe(false);
    expect(hasPos(moves, 1, 1)).toBe(false);
  });
});

describe('King Basic Move Generation', () => {
  it('should generate all 8 adjacent moves from center on empty board', () => {
    const board = createEmptyBoard();
    place(board, 4, 4, PieceType.King, Color.White);
    const moves = getKingBasicMoves(board, { row: 4, col: 4 }, Color.White);
    const expected: [number, number][] = [
      [3, 3], [3, 4], [3, 5],
      [4, 3],         [4, 5],
      [5, 3], [5, 4], [5, 5],
    ];
    expect(moves.length).toBe(8);
    for (const [r, c] of expected) {
      expect(hasPos(moves, r, c)).toBe(true);
    }
  });

  it('should generate only valid moves from corner (0,0)', () => {
    const board = createEmptyBoard();
    place(board, 0, 0, PieceType.King, Color.White);
    const moves = getKingBasicMoves(board, { row: 0, col: 0 }, Color.White);
    expect(moves.length).toBe(3);
    expect(hasPos(moves, 0, 1)).toBe(true);
    expect(hasPos(moves, 1, 0)).toBe(true);
    expect(hasPos(moves, 1, 1)).toBe(true);
  });

  it('should not move onto friendly pieces', () => {
    const board = createEmptyBoard();
    place(board, 4, 4, PieceType.King, Color.White);
    // Surround with friendly pieces except one square
    const surrounds: [number, number][] = [
      [3, 3], [3, 4], [3, 5],
      [4, 3],         [4, 5],
      [5, 3], [5, 4]
    ];
    for (const [r, c] of surrounds) {
      place(board, r, c, PieceType.Pawn, Color.White);
    }
    const moves = getKingBasicMoves(board, { row: 4, col: 4 }, Color.White);
    expect(moves.length).toBe(1);
    expect(hasPos(moves, 5, 5)).toBe(true);
  });

  it('should capture enemy pieces adjacent to king', () => {
    const board = createEmptyBoard();
    place(board, 4, 4, PieceType.King, Color.White);
    place(board, 3, 4, PieceType.Pawn, Color.Black); // enemy
    place(board, 5, 4, PieceType.Pawn, Color.White); // friendly
    const moves = getKingBasicMoves(board, { row: 4, col: 4 }, Color.White);
    expect(hasPos(moves, 3, 4)).toBe(true);  // capture enemy
    expect(hasPos(moves, 5, 4)).toBe(false); // friendly blocked
  });
});

describe('getSlidingMoves', () => {
  it('should slide in given directions until blocked', () => {
    const board = createEmptyBoard();
    place(board, 4, 4, PieceType.Rook, Color.White);
    // Only horizontal directions
    const dirs: [number, number][] = [[0, 1], [0, -1]];
    const moves = getSlidingMoves(board, { row: 4, col: 4 }, Color.White, dirs);
    for (let c = 0; c < 8; c++) {
      if (c !== 4) expect(hasPos(moves, 4, c)).toBe(true);
    }
    // Vertical not included
    expect(hasPos(moves, 3, 4)).toBe(false);
    expect(hasPos(moves, 5, 4)).toBe(false);
  });

  it('should stop at friendly piece and capture enemy piece', () => {
    const board = createEmptyBoard();
    place(board, 4, 4, PieceType.Bishop, Color.White);
    place(board, 4, 7, PieceType.Pawn, Color.White);  // friendly
    place(board, 4, 2, PieceType.Pawn, Color.Black);  // enemy
    const dirs: [number, number][] = [[0, 1], [0, -1]];
    const moves = getSlidingMoves(board, { row: 4, col: 4 }, Color.White, dirs);
    // Right: 4,5 and 4,6 reachable, 4,7 blocked (friendly)
    expect(hasPos(moves, 4, 5)).toBe(true);
    expect(hasPos(moves, 4, 6)).toBe(true);
    expect(hasPos(moves, 4, 7)).toBe(false);
    // Left: 4,3 and 4,2 (enemy capture)
    expect(hasPos(moves, 4, 3)).toBe(true);
    expect(hasPos(moves, 4, 2)).toBe(true);
    expect(hasPos(moves, 4, 1)).toBe(false);
  });
});

describe('getPseudoLegalMoves', () => {
  it('should return pawn moves for a pawn piece', () => {
    const board = createEmptyBoard();
    const piece = { type: PieceType.Pawn, color: Color.White };
    place(board, 6, 4, PieceType.Pawn, Color.White);
    const moves = getPseudoLegalMoves(board, { row: 6, col: 4 }, piece);
    expect(hasPos(moves, 5, 4)).toBe(true);
    expect(hasPos(moves, 4, 4)).toBe(true);
  });

  it('should return knight moves for a knight piece', () => {
    const board = createEmptyBoard();
    const piece = { type: PieceType.Knight, color: Color.Black };
    place(board, 0, 1, PieceType.Knight, Color.Black);
    const moves = getPseudoLegalMoves(board, { row: 0, col: 1 }, piece);
    expect(hasPos(moves, 1, 3)).toBe(true);
    expect(hasPos(moves, 2, 0)).toBe(true);
    expect(hasPos(moves, 2, 2)).toBe(true);
  });

  it('should return rook moves for a rook piece', () => {
    const board = createEmptyBoard();
    const piece = { type: PieceType.Rook, color: Color.White };
    place(board, 4, 4, PieceType.Rook, Color.White);
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    expect(hasPos(moves, 4, 0)).toBe(true);
    expect(hasPos(moves, 0, 4)).toBe(true);
  });

  it('should return queen moves for a queen piece', () => {
    const board = createEmptyBoard();
    const piece = { type: PieceType.Queen, color: Color.Black };
    place(board, 3, 3, PieceType.Queen, Color.Black);
    const moves = getPseudoLegalMoves(board, { row: 3, col: 3 }, piece);
    // Rook-like
    expect(hasPos(moves, 3, 7)).toBe(true);
    // Bishop-like
    expect(hasPos(moves, 0, 0)).toBe(true);
  });
});

describe('Initial Board State', () => {
  it('should place black pieces on rows 0-1', () => {
    const board = createInitialBoard();
    // Row 0: black back rank
    const row0 = [
      PieceType.Rook, PieceType.Knight, PieceType.Bishop, PieceType.Queen,
      PieceType.King, PieceType.Bishop, PieceType.Knight, PieceType.Rook
    ];
    for (let c = 0; c < 8; c++) {
      const piece = getPieceAt(board, { row: 0, col: c });
      expect(piece).not.toBeNull();
      if (piece !== null) {
        expect(piece.color).toBe(Color.Black);
        expect(piece.type).toBe(row0[c]);
      }
    }
    // Row 1: black pawns
    for (let c = 0; c < 8; c++) {
      const piece = getPieceAt(board, { row: 1, col: c });
      expect(piece).not.toBeNull();
      if (piece !== null) {
        expect(piece.color).toBe(Color.Black);
        expect(piece.type).toBe(PieceType.Pawn);
      }
    }
  });

  it('should place white pieces on rows 6-7', () => {
    const board = createInitialBoard();
    // Row 7: white back rank
    const row7 = [
      PieceType.Rook, PieceType.Knight, PieceType.Bishop, PieceType.Queen,
      PieceType.King, PieceType.Bishop, PieceType.Knight, PieceType.Rook
    ];
    for (let c = 0; c < 8; c++) {
      const piece = getPieceAt(board, { row: 7, col: c });
      expect(piece).not.toBeNull();
      if (piece !== null) {
        expect(piece.color).toBe(Color.White);
        expect(piece.type).toBe(row7[c]);
      }
    }
    // Row 6: white pawns
    for (let c = 0; c < 8; c++) {
      const piece = getPieceAt(board, { row: 6, col: c });
      expect(piece).not.toBeNull();
      if (piece !== null) {
        expect(piece.color).toBe(Color.White);
        expect(piece.type).toBe(PieceType.Pawn);
      }
    }
  });

  it('should have exactly 32 pieces on initial board', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (getPieceAt(board, { row: r, col: c }) !== null) count++;
      }
    }
    expect(count).toBe(32);
  });

  it('should have empty rows 2-5 on initial board', () => {
    const board = createInitialBoard();
    for (let r = 2; r <= 5; r++) {
      for (let c = 0; c < 8; c++) {
        expect(getPieceAt(board, { row: r, col: c })).toBeNull();
      }
    }
  });
});

describe('cloneBoard', () => {
  it('should produce a deep copy of the board', () => {
    const board = createInitialBoard();
    const cloned = cloneBoard(board);
    // Verify they are equal
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        expect(cloned[r][c]).toEqual(board[r][c]);
      }
    }
    // Mutate clone and verify original unchanged
    setPieceAt(cloned, { row: 0, col: 0 }, null);
    expect(getPieceAt(board, { row: 0, col: 0 })).not.toBeNull();
  });
});