// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { PieceColor, PieceType } from '../types';
import {
  createInitialBoard,
  cloneBoard,
  getPiece,
  setPiece,
  isInBounds,
  findKing,
} from '../board';

describe('Board Initialization', () => {
  it('should create an 8x8 board', () => {
    const board = createInitialBoard();
    expect(board.length).toBe(8);
    for (const row of board) {
      expect(row.length).toBe(8);
    }
  });

  it('should have exactly 32 pieces on the board', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] !== null) count++;
      }
    }
    expect(count).toBe(32);
  });

  it('should have 16 white pieces', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c]?.color === PieceColor.White) count++;
      }
    }
    expect(count).toBe(16);
  });

  it('should have 16 black pieces', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c]?.color === PieceColor.Black) count++;
      }
    }
    expect(count).toBe(16);
  });

  it('should place Black pieces on rows 0 and 1', () => {
    const board = createInitialBoard();
    for (let c = 0; c < 8; c++) {
      expect(board[0][c]).not.toBeNull();
      expect(board[0][c]?.color).toBe(PieceColor.Black);
      expect(board[1][c]).not.toBeNull();
      expect(board[1][c]?.color).toBe(PieceColor.Black);
    }
  });

  it('should place White pieces on rows 6 and 7', () => {
    const board = createInitialBoard();
    for (let c = 0; c < 8; c++) {
      expect(board[6][c]).not.toBeNull();
      expect(board[6][c]?.color).toBe(PieceColor.White);
      expect(board[7][c]).not.toBeNull();
      expect(board[7][c]?.color).toBe(PieceColor.White);
    }
  });

  it('should have empty rows 2 through 5', () => {
    const board = createInitialBoard();
    for (let r = 2; r <= 5; r++) {
      for (let c = 0; c < 8; c++) {
        expect(board[r][c]).toBeNull();
      }
    }
  });

  it('should place Black pawns on row 1', () => {
    const board = createInitialBoard();
    for (let c = 0; c < 8; c++) {
      expect(board[1][c]?.type).toBe(PieceType.Pawn);
      expect(board[1][c]?.color).toBe(PieceColor.Black);
    }
  });

  it('should place White pawns on row 6', () => {
    const board = createInitialBoard();
    for (let c = 0; c < 8; c++) {
      expect(board[6][c]?.type).toBe(PieceType.Pawn);
      expect(board[6][c]?.color).toBe(PieceColor.White);
    }
  });

  it('should place Black back-rank pieces correctly on row 0', () => {
    const board = createInitialBoard();
    expect(board[0][0]?.type).toBe(PieceType.Rook);
    expect(board[0][0]?.color).toBe(PieceColor.Black);
    expect(board[0][1]?.type).toBe(PieceType.Knight);
    expect(board[0][1]?.color).toBe(PieceColor.Black);
    expect(board[0][2]?.type).toBe(PieceType.Bishop);
    expect(board[0][2]?.color).toBe(PieceColor.Black);
    expect(board[0][3]?.type).toBe(PieceType.Queen);
    expect(board[0][3]?.color).toBe(PieceColor.Black);
    expect(board[0][4]?.type).toBe(PieceType.King);
    expect(board[0][4]?.color).toBe(PieceColor.Black);
    expect(board[0][5]?.type).toBe(PieceType.Bishop);
    expect(board[0][5]?.color).toBe(PieceColor.Black);
    expect(board[0][6]?.type).toBe(PieceType.Knight);
    expect(board[0][6]?.color).toBe(PieceColor.Black);
    expect(board[0][7]?.type).toBe(PieceType.Rook);
    expect(board[0][7]?.color).toBe(PieceColor.Black);
  });

  it('should place White back-rank pieces correctly on row 7', () => {
    const board = createInitialBoard();
    expect(board[7][0]?.type).toBe(PieceType.Rook);
    expect(board[7][0]?.color).toBe(PieceColor.White);
    expect(board[7][1]?.type).toBe(PieceType.Knight);
    expect(board[7][1]?.color).toBe(PieceColor.White);
    expect(board[7][2]?.type).toBe(PieceType.Bishop);
    expect(board[7][2]?.color).toBe(PieceColor.White);
    expect(board[7][3]?.type).toBe(PieceType.Queen);
    expect(board[7][3]?.color).toBe(PieceColor.White);
    expect(board[7][4]?.type).toBe(PieceType.King);
    expect(board[7][4]?.color).toBe(PieceColor.White);
    expect(board[7][5]?.type).toBe(PieceType.Bishop);
    expect(board[7][5]?.color).toBe(PieceColor.White);
    expect(board[7][6]?.type).toBe(PieceType.Knight);
    expect(board[7][6]?.color).toBe(PieceColor.White);
    expect(board[7][7]?.type).toBe(PieceType.Rook);
    expect(board[7][7]?.color).toBe(PieceColor.White);
  });

  it('should have exactly 2 kings on the board', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c]?.type === PieceType.King) count++;
      }
    }
    expect(count).toBe(2);
  });

  it('should have exactly 2 queens on the board', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c]?.type === PieceType.Queen) count++;
      }
    }
    expect(count).toBe(2);
  });

  it('should have exactly 4 rooks on the board', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c]?.type === PieceType.Rook) count++;
      }
    }
    expect(count).toBe(4);
  });

  it('should have exactly 4 bishops on the board', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c]?.type === PieceType.Bishop) count++;
      }
    }
    expect(count).toBe(4);
  });

  it('should have exactly 4 knights on the board', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c]?.type === PieceType.Knight) count++;
      }
    }
    expect(count).toBe(4);
  });

  it('should have exactly 16 pawns on the board', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c]?.type === PieceType.Pawn) count++;
      }
    }
    expect(count).toBe(16);
  });
});

describe('cloneBoard', () => {
  it('should produce a deep copy with the same piece values', () => {
    const board = createInitialBoard();
    const cloned = cloneBoard(board);
    expect(cloned).toEqual(board);
  });

  it('should not share references with the original board', () => {
    const board = createInitialBoard();
    const cloned = cloneBoard(board);
    cloned[0][0] = null;
    expect(board[0][0]).not.toBeNull();
  });

  it('should not share piece object references', () => {
    const board = createInitialBoard();
    const cloned = cloneBoard(board);
    const originalPiece = board[0][0];
    const clonedPiece = cloned[0][0];
    expect(clonedPiece).toEqual(originalPiece);
    if (clonedPiece !== null && originalPiece !== null) {
      expect(clonedPiece).not.toBe(originalPiece);
    }
  });

  it('cloned board should be an 8x8 grid', () => {
    const board = createInitialBoard();
    const cloned = cloneBoard(board);
    expect(cloned.length).toBe(8);
    for (const row of cloned) {
      expect(row.length).toBe(8);
    }
  });
});

describe('getPiece', () => {
  it('should return the correct piece at a given position', () => {
    const board = createInitialBoard();
    const piece = getPiece(board, { row: 0, col: 0 });
    expect(piece).not.toBeNull();
    expect(piece?.type).toBe(PieceType.Rook);
    expect(piece?.color).toBe(PieceColor.Black);
  });

  it('should return null for an empty square', () => {
    const board = createInitialBoard();
    const piece = getPiece(board, { row: 3, col: 3 });
    expect(piece).toBeNull();
  });

  it('should return the White King at row 7 col 4', () => {
    const board = createInitialBoard();
    const piece = getPiece(board, { row: 7, col: 4 });
    expect(piece?.type).toBe(PieceType.King);
    expect(piece?.color).toBe(PieceColor.White);
  });

  it('should return the Black Queen at row 0 col 3', () => {
    const board = createInitialBoard();
    const piece = getPiece(board, { row: 0, col: 3 });
    expect(piece?.type).toBe(PieceType.Queen);
    expect(piece?.color).toBe(PieceColor.Black);
  });
});

describe('setPiece', () => {
  it('should set a piece at a given position', () => {
    const board = createInitialBoard();
    const newPiece = { type: PieceType.Queen, color: PieceColor.White };
    const updated = setPiece(board, { row: 3, col: 3 }, newPiece);
    expect(getPiece(updated, { row: 3, col: 3 })).toEqual(newPiece);
  });

  it('should set null (clear) a position', () => {
    const board = createInitialBoard();
    const updated = setPiece(board, { row: 0, col: 0 }, null);
    expect(getPiece(updated, { row: 0, col: 0 })).toBeNull();
  });

  it('should not mutate other squares when setting a piece', () => {
    const board = createInitialBoard();
    const newPiece = { type: PieceType.Knight, color: PieceColor.Black };
    setPiece(board, { row: 4, col: 4 }, newPiece);
    const piece = getPiece(board, { row: 0, col: 1 });
    expect(piece?.type).toBe(PieceType.Knight);
    expect(piece?.color).toBe(PieceColor.Black);
  });

  it('should overwrite an existing piece', () => {
    const board = createInitialBoard();
    const newPiece = { type: PieceType.Bishop, color: PieceColor.White };
    const updated = setPiece(board, { row: 0, col: 0 }, newPiece);
    expect(getPiece(updated, { row: 0, col: 0 })).toEqual(newPiece);
  });
});

describe('isInBounds', () => {
  it('should return true for valid positions', () => {
    expect(isInBounds({ row: 0, col: 0 })).toBe(true);
    expect(isInBounds({ row: 7, col: 7 })).toBe(true);
    expect(isInBounds({ row: 4, col: 4 })).toBe(true);
    expect(isInBounds({ row: 0, col: 7 })).toBe(true);
    expect(isInBounds({ row: 7, col: 0 })).toBe(true);
  });

  it('should return false for out-of-bounds positions', () => {
    expect(isInBounds({ row: -1, col: 0 })).toBe(false);
    expect(isInBounds({ row: 0, col: -1 })).toBe(false);
    expect(isInBounds({ row: 8, col: 0 })).toBe(false);
    expect(isInBounds({ row: 0, col: 8 })).toBe(false);
    expect(isInBounds({ row: -1, col: -1 })).toBe(false);
    expect(isInBounds({ row: 8, col: 8 })).toBe(false);
  });
});

describe('findKing', () => {
  it('should find the Black King at row 0 col 4', () => {
    const board = createInitialBoard();
    const pos = findKing(board, PieceColor.Black);
    expect(pos).not.toBeNull();
    expect(pos?.row).toBe(0);
    expect(pos?.col).toBe(4);
  });

  it('should find the White King at row 7 col 4', () => {
    const board = createInitialBoard();
    const pos = findKing(board, PieceColor.White);
    expect(pos).not.toBeNull();
    expect(pos?.row).toBe(7);
    expect(pos?.col).toBe(4);
  });

  it('should return null when the king is not on the board', () => {
    const board = createInitialBoard();
    const cleared = setPiece(board, { row: 7, col: 4 }, null);
    const pos = findKing(cleared, PieceColor.White);
    expect(pos).toBeNull();
  });

  it('should find the king even after it has been moved', () => {
    const board = createInitialBoard();
    const king = getPiece(board, { row: 7, col: 4 });
    let updated = setPiece(board, { row: 7, col: 4 }, null);
    updated = setPiece(updated, { row: 5, col: 4 }, king);
    const pos = findKing(updated, PieceColor.White);
    expect(pos).not.toBeNull();
    expect(pos?.row).toBe(5);
    expect(pos?.col).toBe(4);
  });
});