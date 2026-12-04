// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { PieceType, Color } from '../types';
import type { Board, Piece } from '../types';
import { createInitialBoard } from '../boardSetup';

describe('createInitialBoard', () => {
  let board: Board;

  it('should return an 8x8 board', () => {
    board = createInitialBoard();
    expect(board).toHaveLength(8);
    for (let row = 0; row < 8; row++) {
      expect(board[row]).toHaveLength(8);
    }
  });

  it('row 0 col 4 is Black King', () => {
    board = createInitialBoard();
    const piece = board[0][4] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe(PieceType.King);
    expect(piece.color).toBe(Color.Black);
    expect(piece.hasMoved).toBe(false);
  });

  it('row 7 col 4 is White King', () => {
    board = createInitialBoard();
    const piece = board[7][4] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe(PieceType.King);
    expect(piece.color).toBe(Color.White);
    expect(piece.hasMoved).toBe(false);
  });

  it('row 0 col 3 is Black Queen', () => {
    board = createInitialBoard();
    const piece = board[0][3] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe(PieceType.Queen);
    expect(piece.color).toBe(Color.Black);
    expect(piece.hasMoved).toBe(false);
  });

  it('row 7 col 3 is White Queen', () => {
    board = createInitialBoard();
    const piece = board[7][3] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe(PieceType.Queen);
    expect(piece.color).toBe(Color.White);
    expect(piece.hasMoved).toBe(false);
  });

  it('row 0 col 0 is Black Rook', () => {
    board = createInitialBoard();
    const piece = board[0][0] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe(PieceType.Rook);
    expect(piece.color).toBe(Color.Black);
    expect(piece.hasMoved).toBe(false);
  });

  it('row 0 col 7 is Black Rook', () => {
    board = createInitialBoard();
    const piece = board[0][7] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe(PieceType.Rook);
    expect(piece.color).toBe(Color.Black);
    expect(piece.hasMoved).toBe(false);
  });

  it('row 7 col 0 is White Rook', () => {
    board = createInitialBoard();
    const piece = board[7][0] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe(PieceType.Rook);
    expect(piece.color).toBe(Color.White);
    expect(piece.hasMoved).toBe(false);
  });

  it('row 7 col 7 is White Rook', () => {
    board = createInitialBoard();
    const piece = board[7][7] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe(PieceType.Rook);
    expect(piece.color).toBe(Color.White);
    expect(piece.hasMoved).toBe(false);
  });

  it('row 0 col 1 is Black Knight', () => {
    board = createInitialBoard();
    const piece = board[0][1] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe(PieceType.Knight);
    expect(piece.color).toBe(Color.Black);
    expect(piece.hasMoved).toBe(false);
  });

  it('row 0 col 6 is Black Knight', () => {
    board = createInitialBoard();
    const piece = board[0][6] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe(PieceType.Knight);
    expect(piece.color).toBe(Color.Black);
    expect(piece.hasMoved).toBe(false);
  });

  it('row 7 col 1 is White Knight', () => {
    board = createInitialBoard();
    const piece = board[7][1] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe(PieceType.Knight);
    expect(piece.color).toBe(Color.White);
    expect(piece.hasMoved).toBe(false);
  });

  it('row 7 col 6 is White Knight', () => {
    board = createInitialBoard();
    const piece = board[7][6] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe(PieceType.Knight);
    expect(piece.color).toBe(Color.White);
    expect(piece.hasMoved).toBe(false);
  });

  it('row 0 col 2 is Black Bishop', () => {
    board = createInitialBoard();
    const piece = board[0][2] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe(PieceType.Bishop);
    expect(piece.color).toBe(Color.Black);
    expect(piece.hasMoved).toBe(false);
  });

  it('row 0 col 5 is Black Bishop', () => {
    board = createInitialBoard();
    const piece = board[0][5] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe(PieceType.Bishop);
    expect(piece.color).toBe(Color.Black);
    expect(piece.hasMoved).toBe(false);
  });

  it('row 7 col 2 is White Bishop', () => {
    board = createInitialBoard();
    const piece = board[7][2] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe(PieceType.Bishop);
    expect(piece.color).toBe(Color.White);
    expect(piece.hasMoved).toBe(false);
  });

  it('row 7 col 5 is White Bishop', () => {
    board = createInitialBoard();
    const piece = board[7][5] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe(PieceType.Bishop);
    expect(piece.color).toBe(Color.White);
    expect(piece.hasMoved).toBe(false);
  });

  it('all Black pawns are in row 1', () => {
    board = createInitialBoard();
    for (let col = 0; col < 8; col++) {
      const piece = board[1][col] as Piece;
      expect(piece).not.toBeNull();
      expect(piece.type).toBe(PieceType.Pawn);
      expect(piece.color).toBe(Color.Black);
      expect(piece.hasMoved).toBe(false);
    }
  });

  it('all White pawns are in row 6', () => {
    board = createInitialBoard();
    for (let col = 0; col < 8; col++) {
      const piece = board[6][col] as Piece;
      expect(piece).not.toBeNull();
      expect(piece.type).toBe(PieceType.Pawn);
      expect(piece.color).toBe(Color.White);
      expect(piece.hasMoved).toBe(false);
    }
  });

  it('rows 2 through 5 are all null (empty squares)', () => {
    board = createInitialBoard();
    for (let row = 2; row <= 5; row++) {
      for (let col = 0; col < 8; col++) {
        expect(board[row][col]).toBeNull();
      }
    }
  });

  it('all pieces have hasMoved set to false', () => {
    board = createInitialBoard();
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const square = board[row][col];
        if (square !== null) {
          expect(square.hasMoved).toBe(false);
        }
      }
    }
  });

  it('total number of pieces on the board is 32', () => {
    board = createInitialBoard();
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

  it('exactly 16 White pieces and 16 Black pieces', () => {
    board = createInitialBoard();
    let whiteCount = 0;
    let blackCount = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const square = board[row][col];
        if (square !== null) {
          if (square.color === Color.White) {
            whiteCount++;
          } else {
            blackCount++;
          }
        }
      }
    }
    expect(whiteCount).toBe(16);
    expect(blackCount).toBe(16);
  });

  it('Black back rank pieces are all in row 0', () => {
    board = createInitialBoard();
    const expectedTypes: PieceType[] = [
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
      const piece = board[0][col] as Piece;
      expect(piece).not.toBeNull();
      expect(piece.type).toBe(expectedTypes[col]);
      expect(piece.color).toBe(Color.Black);
    }
  });

  it('White back rank pieces are all in row 7', () => {
    board = createInitialBoard();
    const expectedTypes: PieceType[] = [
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
      const piece = board[7][col] as Piece;
      expect(piece).not.toBeNull();
      expect(piece.type).toBe(expectedTypes[col]);
      expect(piece.color).toBe(Color.White);
    }
  });
});