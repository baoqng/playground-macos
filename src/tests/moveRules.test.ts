// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { PieceType, Color } from '../types';
import type { Board, Position, Piece, Move } from '../types';
import { createEmptyBoard, createInitialBoard, cloneBoard } from '../boardSetup';
import { getPseudoLegalMoves } from '../moveGeneration';
import { isKingInCheck, applyMoveToBoard, getLegalMoves } from '../checkAndLegalMoves';

// Helper: place a piece on the board
function placePiece(board: Board, row: number, col: number, type: PieceType, color: Color, hasMoved = false): void {
  board[row][col] = { type, color, hasMoved };
}

// Helper: find all moves to a specific destination
function movesTo(moves: Move[], row: number, col: number): Move[] {
  return moves.filter((m) => m.to.row === row && m.to.col === col);
}

// Helper: check if a move exists in the list
function hasMove(moves: Move[], fromRow: number, fromCol: number, toRow: number, toCol: number): boolean {
  return moves.some(
    (m) => m.from.row === fromRow && m.from.col === fromCol && m.to.row === toRow && m.to.col === toCol
  );
}

describe('createInitialBoard', () => {
  it('should create a board with 32 pieces in correct starting positions', () => {
    const board = createInitialBoard();
    expect(board).toHaveLength(8);
    board.forEach((row) => expect(row).toHaveLength(8));

    // Count total pieces
    let pieceCount = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] !== null) pieceCount++;
      }
    }
    expect(pieceCount).toBe(32);
  });

  it('should place Black pieces on rows 0-1', () => {
    const board = createInitialBoard();
    for (let c = 0; c < 8; c++) {
      const piece = board[0][c];
      expect(piece).not.toBeNull();
      if (piece !== null) {
        expect(piece.color).toBe(Color.Black);
      }
    }
    for (let c = 0; c < 8; c++) {
      const piece = board[1][c];
      expect(piece).not.toBeNull();
      if (piece !== null) {
        expect(piece.color).toBe(Color.Black);
        expect(piece.type).toBe(PieceType.Pawn);
      }
    }
  });

  it('should place White pieces on rows 6-7', () => {
    const board = createInitialBoard();
    for (let c = 0; c < 8; c++) {
      const piece = board[7][c];
      expect(piece).not.toBeNull();
      if (piece !== null) {
        expect(piece.color).toBe(Color.White);
      }
    }
    for (let c = 0; c < 8; c++) {
      const piece = board[6][c];
      expect(piece).not.toBeNull();
      if (piece !== null) {
        expect(piece.color).toBe(Color.White);
        expect(piece.type).toBe(PieceType.Pawn);
      }
    }
  });

  it('should have empty rows 2-5', () => {
    const board = createInitialBoard();
    for (let r = 2; r <= 5; r++) {
      for (let c = 0; c < 8; c++) {
        expect(board[r][c]).toBeNull();
      }
    }
  });

  it('should place back-rank pieces in correct order for Black (row 0)', () => {
    const board = createInitialBoard();
    const expectedTypes = [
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
      const piece = board[0][c];
      expect(piece).not.toBeNull();
      if (piece !== null) {
        expect(piece.type).toBe(expectedTypes[c]);
        expect(piece.color).toBe(Color.Black);
      }
    }
  });

  it('should place back-rank pieces in correct order for White (row 7)', () => {
    const board = createInitialBoard();
    const expectedTypes = [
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
      const piece = board[7][c];
      expect(piece).not.toBeNull();
      if (piece !== null) {
        expect(piece.type).toBe(expectedTypes[c]);
        expect(piece.color).toBe(Color.White);
      }
    }
  });
});

describe('createEmptyBoard', () => {
  it('should create an 8x8 board of nulls', () => {
    const board = createEmptyBoard();
    expect(board).toHaveLength(8);
    for (let r = 0; r < 8; r++) {
      expect(board[r]).toHaveLength(8);
      for (let c = 0; c < 8; c++) {
        expect(board[r][c]).toBeNull();
      }
    }
  });
});

describe('cloneBoard', () => {
  it('should produce a deep copy that does not share references', () => {
    const board = createInitialBoard();
    const clone = cloneBoard(board);
    expect(clone).toEqual(board);
    // Mutate original
    board[0][0] = null;
    expect(clone[0][0]).not.toBeNull();
  });
});

// ─── PAWN MOVE GENERATION ───────────────────────────────────────────────────

describe('Pawn pseudo-legal moves', () => {
  describe('White pawn', () => {
    it('should move one square forward (upward, decreasing row) from non-start row', () => {
      const board = createEmptyBoard();
      placePiece(board, 4, 4, PieceType.Pawn, Color.White, true);
      placePiece(board, 7, 4, PieceType.King, Color.White);
      placePiece(board, 0, 4, PieceType.King, Color.Black);

      const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
      expect(hasMove(moves, 4, 4, 3, 4)).toBe(true);
      expect(hasMove(moves, 4, 4, 2, 4)).toBe(false);
    });

    it('should move two squares forward from start row (row 6)', () => {
      const board = createEmptyBoard();
      placePiece(board, 6, 4, PieceType.Pawn, Color.White, false);
      placePiece(board, 7, 4, PieceType.King, Color.White);
      placePiece(board, 0, 4, PieceType.King, Color.Black);

      const moves = getPseudoLegalMoves(board, { row: 6, col: 4 }, null);
      expect(hasMove(moves, 6, 4, 5, 4)).toBe(true);
      expect(hasMove(moves, 6, 4, 4, 4)).toBe(true);
    });

    it('should not move two squares if one-square path is blocked', () => {
      const board = createEmptyBoard();
      placePiece(board, 6, 4, PieceType.Pawn, Color.White, false);
      placePiece(board, 5, 4, PieceType.Pawn, Color.Black, true); // blocker
      placePiece(board, 7, 4, PieceType.King, Color.White);
      placePiece(board, 0, 4, PieceType.King, Color.Black);

      const moves = getPseudoLegalMoves(board, { row: 6, col: 4 }, null);
      expect(hasMove(moves, 6, 4, 5, 4)).toBe(false);
      expect(hasMove(moves, 6, 4, 4, 4)).toBe(false);
    });

    it('should capture diagonally forward', () => {
      const board = createEmptyBoard();
      placePiece(board, 4, 4, PieceType.Pawn, Color.White, true);
      placePiece(board, 3, 3, PieceType.Pawn, Color.Black, true); // capturable
      placePiece(board, 3, 5, PieceType.Pawn, Color.Black, true); // capturable
      placePiece(board, 7, 4, PieceType.King, Color.White);
      placePiece(board, 0, 4, PieceType.King, Color.Black);

      const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
      expect(hasMove(moves, 4, 4, 3, 3)).toBe(true);
      expect(hasMove(moves, 4, 4, 3, 5)).toBe(true);
    });

    it('should not capture own piece diagonally', () => {
      const board = createEmptyBoard();
      placePiece(board, 4, 4, PieceType.Pawn, Color.White, true);
      placePiece(board, 3, 3, PieceType.Pawn, Color.White, true); // own piece
      placePiece(board, 7, 4, PieceType.King, Color.White);
      placePiece(board, 0, 4, PieceType.King, Color.Black);

      const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
      expect(hasMove(moves, 4, 4, 3, 3)).toBe(false);
    });

    it('should not move forward if blocked by any piece', () => {
      const board = createEmptyBoard();
      placePiece(board, 4, 4, PieceType.Pawn, Color.White, true);
      placePiece(board, 3, 4, PieceType.Pawn, Color.White, true); // blocker
      placePiece(board, 7, 4, PieceType.King, Color.White);
      placePiece(board, 0, 4, PieceType.King, Color.Black);

      const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
      expect(hasMove(moves, 4, 4, 3, 4)).toBe(false);
    });

    it('should include en passant capture', () => {
      const board = createEmptyBoard();
      placePiece(board, 3, 4, PieceType.Pawn, Color.White, true);
      placePiece(board, 3, 5, PieceType.Pawn, Color.Black, true); // en passant target piece
      placePiece(board, 7, 4, PieceType.King, Color.White);
      placePiece(board, 0, 4, PieceType.King, Color.Black);

      const enPassantTarget: Position = { row: 2, col: 5 };
      const moves = getPseudoLegalMoves(board, { row: 3, col: 4 }, enPassantTarget);
      const epMove = moves.find((m) => m.isEnPassant === true);
      expect(epMove).toBeDefined();
      if (epMove) {
        expect(epMove.to.row).toBe(2);
        expect(epMove.to.col).toBe(5);
      }
    });
  });

  describe('Black pawn', () => {
    it('should move one square forward (downward, increasing row) from non-start row', () => {
      const board = createEmptyBoard();
      placePiece(board, 4, 4, PieceType.Pawn, Color.Black, true);
      placePiece(board, 0, 4, PieceType.King, Color.Black);
      placePiece(board, 7, 4, PieceType.King, Color.White);

      const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
      expect(hasMove(moves, 4, 4, 5, 4)).toBe(true);
      expect(hasMove(moves, 4, 4, 6, 4)).toBe(false);
    });

    it('should move two squares forward from start row (row 1)', () => {
      const board = createEmptyBoard();
      placePiece(board, 1, 4, PieceType.Pawn, Color.Black, false);
      placePiece(board, 0, 4, PieceType.King, Color.Black);
      placePiece(board, 7, 4, PieceType.King, Color.White);

      const moves = getPseudoLegalMoves(board, { row: 1, col: 4 }, null);
      expect(hasMove(moves, 1, 4, 2, 4)).toBe(true);
      expect(hasMove(moves, 1, 4, 3, 4)).toBe(true);
    });

    it('should capture diagonally forward (downward)', () => {
      const board = createEmptyBoard();
      placePiece(board, 4, 4, PieceType.Pawn, Color.Black, true);
      placePiece(board, 5, 3, PieceType.Pawn, Color.White, true);
      placePiece(board, 5, 5, PieceType.Pawn, Color.White, true);
      placePiece(board, 0, 4, PieceType.King, Color.Black);
      placePiece(board, 7, 4, PieceType.King, Color.White);

      const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
      expect(hasMove(moves, 4, 4, 5, 3)).toBe(true);
      expect(hasMove(moves, 4, 4, 5, 5)).toBe(true);
    });

    it('should include en passant capture for Black', () => {
      const board = createEmptyBoard();
      placePiece(board, 4, 3, PieceType.Pawn, Color.Black, true);
      placePiece(board, 4, 2, PieceType.Pawn, Color.White, true);
      placePiece(board, 0, 4, PieceType.King, Color.Black);
      placePiece(board, 7, 4, PieceType.King, Color.White);

      const enPassantTarget: Position = { row: 5, col: 2 };
      const moves = getPseudoLegalMoves(board, { row: 4, col: 3 }, enPassantTarget);
      const epMove = moves.find((m) => m.isEnPassant === true);
      expect(epMove).toBeDefined();
      if (epMove) {
        expect(epMove.to.row).toBe(5);
        expect(epMove.to.col).toBe(2);
      }
    });
  });
});

// ─── KNIGHT MOVE GENERATION ─────────────────────────────────────────────────

describe('Knight pseudo-legal moves', () => {
  it('should generate all 8 L-shaped moves from center', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, PieceType.Knight, Color.White, true);
    placePiece(board, 7, 0, PieceType.King, Color.White);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
    const destinations = moves.map((m) => `${m.to.row},${m.to.col}`);

    const expected = [
      '2,3', '2,5', '3,2', '3,6', '5,2', '5,6', '6,3', '6,5',
    ];
    for (const dest of expected) {
      expect(destinations).toContain(dest);
    }
    expect(moves.length).toBe(8);
  });

  it('should generate only 2 moves from corner (0,0)', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 0, PieceType.Knight, Color.Black, true);
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);

    const moves = getPseudoLegalMoves(board, { row: 0, col: 0 }, null);
    expect(moves.length).toBe(2);
    expect(hasMove(moves, 0, 0, 1, 2)).toBe(true);
    expect(hasMove(moves, 0, 0, 2, 1)).toBe(true);
  });

  it('should capture enemy pieces but not own pieces', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, PieceType.Knight, Color.White, true);
    placePiece(board, 2, 3, PieceType.Pawn, Color.Black, true); // capturable
    placePiece(board, 2, 5, PieceType.Pawn, Color.White, true); // own piece - blocked
    placePiece(board, 7, 0, PieceType.King, Color.White);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
    expect(hasMove(moves, 4, 4, 2, 3)).toBe(true);
    expect(hasMove(moves, 4, 4, 2, 5)).toBe(false);
  });
});

// ─── BISHOP MOVE GENERATION ─────────────────────────────────────────────────

describe('Bishop pseudo-legal moves', () => {
  it('should slide diagonally in all 4 directions', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, PieceType.Bishop, Color.White, true);
    placePiece(board, 7, 0, PieceType.King, Color.White);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
    // Diagonal up-left: (3,3),(2,2),(1,1),(0,0) but (0,0) has Black King - capturable
    expect(hasMove(moves, 4, 4, 3, 3)).toBe(true);
    expect(hasMove(moves, 4, 4, 2, 2)).toBe(true);
    expect(hasMove(moves, 4, 4, 1, 1)).toBe(true);
    // Diagonal up-right
    expect(hasMove(moves, 4, 4, 3, 5)).toBe(true);
    expect(hasMove(moves, 4, 4, 2, 6)).toBe(true);
    // Diagonal down-left
    expect(hasMove(moves, 4, 4, 5, 3)).toBe(true);
    expect(hasMove(moves, 4, 4, 6, 2)).toBe(true);
    // Diagonal down-right
    expect(hasMove(moves, 4, 4, 5, 5)).toBe(true);
    expect(hasMove(moves, 4, 4, 6, 6)).toBe(true);
  });

  it('should be blocked by own pieces', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, PieceType.Bishop, Color.White, true);
    placePiece(board, 3, 3, PieceType.Pawn, Color.White, true); // blocks up-left
    placePiece(board, 7, 0, PieceType.King, Color.White);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
    expect(hasMove(moves, 4, 4, 3, 3)).toBe(false);
    expect(hasMove(moves, 4, 4, 2, 2)).toBe(false);
  });

  it('should capture enemy pieces and stop sliding', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, PieceType.Bishop, Color.White, true);
    placePiece(board, 2, 2, PieceType.Pawn, Color.Black, true); // capturable
    placePiece(board, 7, 0, PieceType.King, Color.White);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
    expect(hasMove(moves, 4, 4, 3, 3)).toBe(true);
    expect(hasMove(moves, 4, 4, 2, 2)).toBe(true); // capture
    expect(hasMove(moves, 4, 4, 1, 1)).toBe(false); // blocked after capture
  });
});

// ─── ROOK MOVE GENERATION ───────────────────────────────────────────────────

describe('Rook pseudo-legal moves', () => {
  it('should slide along ranks and files', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White, true);
    placePiece(board, 7, 0, PieceType.King, Color.White);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
    // Along row 4
    for (let c = 0; c <= 3; c++) {
      expect(hasMove(moves, 4, 4, 4, c)).toBe(true);
    }
    for (let c = 5; c <= 7; c++) {
      expect(hasMove(moves, 4, 4, 4, c)).toBe(true);
    }
    // Along col 4
    for (let r = 0; r <= 3; r++) {
      expect(hasMove(moves, 4, 4, r, 4)).toBe(true);
    }
    for (let r = 5; r <= 7; r++) {
      expect(hasMove(moves, 4, 4, r, 4)).toBe(true);
    }
  });

  it('should be blocked by own pieces', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White, true);
    placePiece(board, 4, 2, PieceType.Pawn, Color.White, true); // blocks left
    placePiece(board, 7, 0, PieceType.King, Color.White);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
    expect(hasMove(moves, 4, 4, 4, 3)).toBe(true); // one left ok
    expect(hasMove(moves, 4, 4, 4, 2)).toBe(false); // own piece
    expect(hasMove(moves, 4, 4, 4, 1)).toBe(false); // behind own piece
  });

  it('should capture enemy pieces and stop sliding', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White, true);
    placePiece(board, 4, 1, PieceType.Pawn, Color.Black, true); // capturable
    placePiece(board, 7, 0, PieceType.King, Color.White);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
    expect(hasMove(moves, 4, 4, 4, 3)).toBe(true);
    expect(hasMove(moves, 4, 4, 4, 2)).toBe(true);
    expect(hasMove(moves, 4, 4, 4, 1)).toBe(true); // capture
    expect(hasMove(moves, 4, 4, 4, 0)).toBe(false); // blocked after capture
  });
});

// ─── QUEEN MOVE GENERATION ──────────────────────────────────────────────────

describe('Queen pseudo-legal moves', () => {
  it('should combine bishop and rook moves', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, PieceType.Queen, Color.White, true);
    placePiece(board, 7, 0, PieceType.King, Color.White);
    placePiece(board, 0, 7, PieceType.King, Color.Black);

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
    // Rook-like
    expect(hasMove(moves, 4, 4, 4, 0)).toBe(true);
    expect(hasMove(moves, 4, 4, 4, 7)).toBe(true);
    expect(hasMove(moves, 4, 4, 0, 4)).toBe(true);
    expect(hasMove(moves, 4, 4, 7, 4)).toBe(true);
    // Bishop-like
    expect(hasMove(moves, 4, 4, 3, 3)).toBe(true);
    expect(hasMove(moves, 4, 4, 1, 7)).toBe(true);
    expect(hasMove(moves, 4, 4, 5, 5)).toBe(true);
    expect(hasMove(moves, 4, 4, 5, 3)).toBe(true);
  });
});

// ─── KING MOVE GENERATION ───────────────────────────────────────────────────

describe('King pseudo-legal moves', () => {
  it('should move one square in any direction', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
    const expected = [
      [3, 3], [3, 4], [3, 5],
      [4, 3],         [4, 5],
      [5, 3], [5, 4], [5, 5],
    ];
    for (const [r, c] of expected) {
      expect(hasMove(moves, 4, 4, r, c)).toBe(true);
    }
  });

  it('should not move to squares occupied by own pieces', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, PieceType.King, Color.White, true);
    placePiece(board, 3, 3, PieceType.Pawn, Color.White, true);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
    expect(hasMove(moves, 4, 4, 3, 3)).toBe(false);
  });
});

// ─── CASTLING ───────────────────────────────────────────────────────────────

describe('Castling', () => {
  it('White king-side castling: should be legal when path is clear', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, false);
    placePiece(board, 7, 7, PieceType.Rook, Color.White, false);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const moves = getLegalMoves(board, { row: 7, col: 4 }, null);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 6);
    expect(castleMove).toBeDefined();
  });

  it('White queen-side castling: should be legal when path is clear', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, false);
    placePiece(board, 7, 0, PieceType.Rook, Color.White, false);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const moves = getLegalMoves(board, { row: 7, col: 4 }, null);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 2);
    expect(castleMove).toBeDefined();
  });

  it('Castling should not be allowed if king has moved', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, true); // hasMoved = true
    placePiece(board, 7, 7, PieceType.Rook, Color.White, false);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const moves = getLegalMoves(board, { row: 7, col: 4 }, null);
    const castleMove = moves.find((m) => m.isCastling);
    expect(castleMove).toBeUndefined();
  });

  it('Castling should not be allowed if rook has moved', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, false);
    placePiece(board, 7, 7, PieceType.Rook, Color.White, true); // hasMoved = true
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const moves = getLegalMoves(board, { row: 7, col: 4 }, null);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 6);
    expect(castleMove).toBeUndefined();
  });

  it('Castling should not be allowed if path is blocked', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, false);
    placePiece(board, 7, 7, PieceType.Rook, Color.White, false);
    placePiece(board, 7, 6, PieceType.Knight, Color.White, false); // blocks path
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const moves = getLegalMoves(board, { row: 7, col: 4 }, null);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 6);
    expect(castleMove).toBeUndefined();
  });

  it('Castling should not be allowed if king is in check', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, false);
    placePiece(board, 7, 7, PieceType.Rook, Color.White, false);
    placePiece(board, 0, 4, PieceType.Rook, Color.Black, false); // puts king in check
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const moves = getLegalMoves(board, { row: 7, col: 4 }, null);
    const castleMove = moves.find((m) => m.isCastling);
    expect(castleMove).toBeUndefined();
  });

  it('Black king-side castling: should be legal when path is clear', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 4, PieceType.King, Color.Black, false);
    placePiece(board, 0, 7, PieceType.Rook, Color.Black, false);
    placePiece(board, 7, 4, PieceType.King, Color.White);

    const moves = getLegalMoves(board, { row: 0, col: 4 }, null);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 6);
    expect(castleMove).toBeDefined();
  });
});

// ─── LEGAL MOVES (KING SAFETY) ──────────────────────────────────────────────

describe('getLegalMoves - King safety filtering', () => {
  it('should exclude moves that leave own king in check', () => {
    // White king at (7,4), White rook at (4,4), Black rook at (0,4) attacking along file
    // Moving the white rook off the file would expose the king
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 4, 4, PieceType.Rook, Color.White, true); // pinned on file 4
    placePiece(board, 0, 4, PieceType.Rook, Color.Black, true); // attacker
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const moves = getLegalMoves(board, { row: 4, col: 4 }, null);
    // The rook can only move along file 4 (pinned)
    for (const m of moves) {
      expect(m.to.col).toBe(4);
    }
  });

  it('should allow king to move to safe squares only', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 5, 3, PieceType.Rook, Color.Black, true); // controls col 3 from row 5 down and row from col 3
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const moves = getLegalMoves(board, { row: 7, col: 4 }, null);
    // King should not move to any square attacked by the black rook
    for (const m of moves) {
      // If king moves to row 5, col 3 is attacked on that row; col 3 is attacked entirely by rook
      expect(m.to.col).not.toBe(3);
    }
  });

  it('should return empty array when piece has no legal moves (all lead to check)', () => {
    // King surrounded by own pieces and in check - no escape
    const board = createEmptyBoard();
    placePiece(board, 7, 7, PieceType.King, Color.White, true);
    placePiece(board, 7, 6, PieceType.Pawn, Color.White, true); // blocks
    placePiece(board, 6, 7, PieceType.Pawn, Color.White, true); // blocks
    placePiece(board, 6, 6, PieceType.Pawn, Color.White, true); // blocks diagonal
    placePiece(board, 5, 5, PieceType.Queen, Color.Black, true); // attacks (6,6) and beyond
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const moves = getLegalMoves(board, { row: 7, col: 7 }, null);
    expect(moves.length).toBe(0);
  });

  it('a pinned pawn cannot move off the pin line', () => {
    // White king at (7,4), White pawn at (6,4), Black rook at (0,4)
    // Pawn is pinned along file 4; it can only move forward (along file 4) if path is clear
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 6, 4, PieceType.Pawn, Color.White, false); // pinned
    placePiece(board, 0, 4, PieceType.Rook, Color.Black, true);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const moves = getLegalMoves(board, { row: 6, col: 4 }, null);
    // Pawn moves forward along pin line (col 4) are allowed
    for (const m of moves) {
      expect(m.to.col).toBe(4);
    }
  });

  it('a diagonally pinned pawn cannot move at all (forward is off pin line)', () => {
    // White king at (7,7), White pawn at (6,6), Black bishop at (0,0)
    const board = createEmptyBoard();
    placePiece(board, 7, 7, PieceType.King, Color.White, true);
    placePiece(board, 6, 6, PieceType.Pawn, Color.White, false);
    placePiece(board, 0, 0, PieceType.Bishop, Color.Black, true);
    placePiece(board, 0, 7, PieceType.King, Color.Black);

    const moves = getLegalMoves(board, { row: 6, col: 6 }, null);
    // Pawn forward moves change the col, breaking the diagonal pin => expose king => illegal
    expect(moves.length).toBe(0);
  });
});

// ─── isKingInCheck ───────────────────────────────────────────────────────────

describe('isKingInCheck', () => {
  it('should return false when king is not in check', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    expect(isKingInCheck(board, Color.White)).toBe(false);
  });

  it('should return true when king is in check from a rook', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 4, PieceType.Rook, Color.Black, true);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('should return true when king is in check from a bishop', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 4, 1, PieceType.Bishop, Color.Black, true);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('should return true when king is in check from a knight', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 5, 3, PieceType.Knight, Color.Black, true);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('should return true when king is in check from a pawn (White king attacked by Black pawn)', () => {
    const board = createEmptyBoard();
    // Black pawn attacks downward diagonally, but attacks White king below it
    // Black pawn at (5,3) attacks (6,2) and (6,4)
    placePiece(board, 6, 4, PieceType.King, Color.White, true);
    placePiece(board, 5, 3, PieceType.Pawn, Color.Black, true);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('should return true when white king is attacked by a white pawn — wait, no: White king attacked by Black pawn from row-1 direction', () => {
    // White pawn at row+1 attacks White king? No. Test: White pawn attacks upward.
    // Black king at (1,4) attacked by White pawn at (2,3) or (2,5)
    const board = createEmptyBoard();
    placePiece(board, 1, 4, PieceType.King, Color.Black, true);
    placePiece(board, 2, 3, PieceType.Pawn, Color.White, true);
    placePiece(board, 7, 4, PieceType.King, Color.White);

    expect(isKingInCheck(board, Color.Black)).toBe(true);
  });

  it('should return false when a piece blocks the check', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 4, 4, PieceType.Rook, Color.White, true); // blocker
    placePiece(board, 0, 4, PieceType.Rook, Color.Black, true);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    expect(isKingInCheck(board, Color.White)).toBe(false);
  });
});

// ─── applyMoveToBoard ────────────────────────────────────────────────────────

describe('applyMoveToBoard', () => {
  it('should move a piece from source to destination', () => {
    const board = createEmptyBoard();
    placePiece(board, 6, 4, PieceType.Pawn, Color.White, false);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const move: Move = { from: { row: 6, col: 4 }, to: { row: 5, col: 4 } };
    const newBoard = applyMoveToBoard(board, move);

    expect(newBoard[6][4]).toBeNull();
    expect(newBoard[5][4]).not.toBeNull();
    if (newBoard[5][4] !== null) {
      expect(newBoard[5][4].type).toBe(PieceType.Pawn);
    }
  });

  it('should set hasMoved to true after moving', () => {
    const board = createEmptyBoard();
    placePiece(board, 6, 4, PieceType.Pawn, Color.White, false);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const move: Move = { from: { row: 6, col: 4 }, to: { row: 5, col: 4 } };
    const newBoard = applyMoveToBoard(board, move);

    if (newBoard[5][4] !== null) {
      expect(newBoard[5][4].hasMoved).toBe(true);
    }
  });

  it('should handle en passant correctly by removing captured pawn', () => {
    const board = createEmptyBoard();
    placePiece(board, 3, 4, PieceType.Pawn, Color.White, true);
    placePiece(board, 3, 5, PieceType.Pawn, Color.Black, true);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const capturedPiece: Piece = { type: PieceType.Pawn, color: Color.Black, hasMoved: true };
    const move: Move = {
      from: { row: 3, col: 4 },
      to: { row: 2, col: 5 },
      isEnPassant: true,
      captured: capturedPiece,
    };
    const newBoard = applyMoveToBoard(board, move);

    expect(newBoard[3][5]).toBeNull(); // captured pawn removed
    expect(newBoard[2][5]).not.toBeNull(); // moving pawn arrived
    expect(newBoard[3][4]).toBeNull(); // source cleared
  });

  it('should handle pawn promotion', () => {
    const board = createEmptyBoard();
    placePiece(board, 1, 4, PieceType.Pawn, Color.White, true);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const move: Move = {
      from: { row: 1, col: 4 },
      to: { row: 0, col: 4 },
      promotion: PieceType.Queen,
    };
    const newBoard = applyMoveToBoard(board, move);

    expect(newBoard[0][4]).not.toBeNull();
    if (newBoard[0][4] !== null) {
      expect(newBoard[0][4].type).toBe(PieceType.Queen);
      expect(newBoard[0][4].color).toBe(Color.White);
    }
    expect(newBoard[1][4]).toBeNull();
  });

  it('should handle kingside castling: move king and rook', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, false);
    placePiece(board, 7, 7, PieceType.Rook, Color.White, false);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const move: Move = {
      from: { row: 7, col: 4 },
      to: { row: 7, col: 6 },
      isCastling: true,
    };
    const newBoard = applyMoveToBoard(board, move);

    expect(newBoard[7][4]).toBeNull();
    expect(newBoard[7][7]).toBeNull();
    if (newBoard[7][6] !== null) {
      expect(newBoard[7][6].type).toBe(PieceType.King);
    }
    if (newBoard[7][5] !== null) {
      expect(newBoard[7][5].type).toBe(PieceType.Rook);
    }
  });

  it('should handle queenside castling: move king and rook', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, false);
    placePiece(board, 7, 0, PieceType.Rook, Color.White, false);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const move: Move = {
      from: { row: 7, col: 4 },
      to: { row: 7, col: 2 },
      isCastling: true,
    };
    const newBoard = applyMoveToBoard(board, move);

    expect(newBoard[7][4]).toBeNull();
    expect(newBoard[7][0]).toBeNull();
    if (newBoard[7][2] !== null) {
      expect(newBoard[7][2].type).toBe(PieceType.King);
    }
    if (newBoard[7][3] !== null) {
      expect(newBoard[7][3].type).toBe(PieceType.Rook);
    }
  });

  it('should not mutate the original board', () => {
    const board = createEmptyBoard();
    placePiece(board, 6, 4, PieceType.Pawn, Color.White, false);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const originalPiece = board[6][4];
    const move: Move = { from: { row: 6, col: 4 }, to: { row: 5, col: 4 } };
    applyMoveToBoard(board, move);

    expect(board[6][4]).toBe(originalPiece);
    expect(board[5][4]).toBeNull();
  });
});

// ─── PAWN PROMOTION ──────────────────────────────────────────────────────────

describe('Pawn promotion moves', () => {
  it('White pawn at row 1 should generate promotion moves to row 0', () => {
    const board = createEmptyBoard();
    placePiece(board, 1, 4, PieceType.Pawn, Color.White, true);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const moves = getPseudoLegalMoves(board, { row: 1, col: 4 }, null);
    const promotionMoves = moves.filter((m) => m.promotion !== undefined);
    expect(promotionMoves.length).toBeGreaterThan(0);
    // Should promote to Q, R, B, N
    const promotionTypes = promotionMoves.map((m) => m.promotion);
    expect(promotionTypes).toContain(PieceType.Queen);
    expect(promotionTypes).toContain(PieceType.Rook);
    expect(promotionTypes).toContain(PieceType.Bishop);
    expect(promotionTypes).toContain(PieceType.Knight);
  });

  it('Black pawn at row 6 should generate promotion moves to row 7', () => {
    const board = createEmptyBoard();
    placePiece(board, 6, 4, PieceType.Pawn, Color.Black, true);
    placePiece(board, 0, 0, PieceType.King, Color.Black);
    placePiece(board, 7, 7, PieceType.King, Color.White);

    const moves = getPseudoLegalMoves(board, { row: 6, col: 4 }, null);
    const promotionMoves = moves.filter((m) => m.promotion !== undefined);
    expect(promotionMoves.length).toBeGreaterThan(0);
    const promotionTypes = promotionMoves.map((m) => m.promotion);
    expect(promotionTypes).toContain(PieceType.Queen);
  });
});

// ─── FULL GAME SCENARIO: initial position moves ──────────────────────────────

describe('Initial board legal moves', () => {
  it('White should have 20 legal moves at start (16 pawn + 4 knight)', () => {
    const board = createInitialBoard();
    let totalMoves = 0;
    for (let c = 0; c < 8; c++) {
      totalMoves += getLegalMoves(board, { row: 6, col: c }, null).length; // white pawns
    }
    // White knights
    totalMoves += getLegalMoves(board, { row: 7, col: 1 }, null).length;
    totalMoves += getLegalMoves(board, { row: 7, col: 6 }, null).length;
    expect(totalMoves).toBe(20);
  });

  it('White pawn at (6,0) should be able to move to (5,0) and (4,0)', () => {
    const board = createInitialBoard();
    const moves = getLegalMoves(board, { row: 6, col: 0 }, null);
    expect(hasMove(moves, 6, 0, 5, 0)).toBe(true);
    expect(hasMove(moves, 6, 0, 4, 0)).toBe(true);
  });

  it('White knight at (7,1) should move to (5,0) and (5,2)', () => {
    const board = createInitialBoard();
    const moves = getLegalMoves(board, { row: 7, col: 1 }, null);
    expect(hasMove(moves, 7, 1, 5, 0)).toBe(true);
    expect(hasMove(moves, 7, 1, 5, 2)).toBe(true);
    expect(moves.length).toBe(2);
  });

  it('White queen should have no legal moves at start (blocked)', () => {
    const board = createInitialBoard();
    const moves = getLegalMoves(board, { row: 7, col: 3 }, null);
    expect(moves.length).toBe(0);
  });

  it('White king should have no legal moves at start (blocked)', () => {
    const board = createInitialBoard();
    const moves = getLegalMoves(board, { row: 7, col: 4 }, null);
    expect(moves.length).toBe(0);
  });
});

// ─── EDGE CASES ──────────────────────────────────────────────────────────────

describe('Edge cases', () => {
  it('getLegalMoves returns empty array for empty square', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const moves = getLegalMoves(board, { row: 4, col: 4 }, null);
    expect(moves).toEqual([]);
  });

  it('getPseudoLegalMoves returns empty array for empty square', () => {
    const board = createEmptyBoard();
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
    expect(moves).toEqual([]);
  });

  it('King cannot move into check from enemy rook', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 5, PieceType.Rook, Color.Black, true); // controls col 5
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const moves = getLegalMoves(board, { row: 7, col: 4 }, null);
    // King should not move to col 5
    for (const m of moves) {
      expect(m.to.col).not.toBe(5);
    }
  });

  it('King cannot move into check from enemy pawn', () => {
    // White king at (5,4), Black pawn at (3,3) — attacks (4,2) and (4,4)
    // If white king moves to (4,4) it would be attacked by pawn at (3,3) only if pawn is Black
    // Black pawn attacks downward: from (3,3) attacks (4,2) and (4,4)
    const board = createEmptyBoard();
    placePiece(board, 5, 4, PieceType.King, Color.White, true);
    placePiece(board, 3, 3, PieceType.Pawn, Color.Black, true);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const moves = getLegalMoves(board, { row: 5, col: 4 }, null);
    // (4,4) is attacked by pawn
    expect(hasMove(moves, 5, 4, 4, 4)).toBe(false);
  });

  it('Pawn cannot capture forward, only diagonally', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, PieceType.Pawn, Color.White, true);
    placePiece(board, 3, 4, PieceType.Pawn, Color.Black, true); // directly in front
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null);
    // Forward move blocked by enemy (can't capture forward)
    expect(hasMove(moves, 4, 4, 3, 4)).toBe(false);
  });

  it('maxTotal constraint: total moves must not exceed 1000', () => {
    const maxTotal = 1000;
    const board = createInitialBoard();
    let total = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (piece !== null) {
          total += getLegalMoves(board, { row: r, col: c }, null).length;
        }
      }
    }
    expect(total).toBeLessThanOrEqual(maxTotal);
  });

  it('cloneBoard produces independent copy', () => {
    const board = createInitialBoard();
    const clone = cloneBoard(board);

    // Modify clone
    clone[0][0] = null;
    expect(board[0][0]).not.toBeNull();

    // Modify piece in clone
    const cloneB2 = cloneBoard(board);
    const piece = cloneB2[1][0];
    if (piece !== null) {
      (piece as Piece).hasMoved = true;
    }
    // Original should not be affected
    expect(board[1][0]?.hasMoved).toBe(false);
  });
});