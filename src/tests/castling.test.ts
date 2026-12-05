// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { Board, PieceColor, CastlingRights, Move, Position, Piece } from '../types';
import { getCastlingMoves } from '../specialMoves';
import { isSquareAttacked, getLegalMoves } from '../checkDetection';
import { createInitialBoard } from '../types';

// Helper: create an empty 8x8 board
function createEmptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

// Helper: place a piece on the board
function placePiece(board: Board, row: number, col: number, piece: Piece): void {
  board[row][col] = piece;
}

// Helper: create default full castling rights
function fullCastlingRights(): CastlingRights {
  return {
    whiteKingside: true,
    whiteQueenside: true,
    blackKingside: true,
    blackQueenside: true,
  };
}

// Helper: create no castling rights
function noCastlingRights(): CastlingRights {
  return {
    whiteKingside: false,
    whiteQueenside: false,
    blackKingside: false,
    blackQueenside: false,
  };
}

// CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
// White king starts at row 7, col 4; white rooks at row 7 col 0 (queenside) and row 7 col 7 (kingside)
// Black king starts at row 0, col 4; black rooks at row 0 col 0 (queenside) and row 0 col 7 (kingside)

describe('getCastlingMoves', () => {
  describe('White kingside castling', () => {
    it('should allow kingside castling when path is clear and rights intact', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 7, { type: 'rook', color: 'white' });
      // cols 5 and 6 are empty

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const kingsideMoves = moves.filter(m => m.isCastling && m.to.col === 6 && m.from.row === 7);
      expect(kingsideMoves.length).toBeGreaterThanOrEqual(1);
    });

    it('should not allow kingside castling when piece is in the way at col 5', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 7, { type: 'rook', color: 'white' });
      placePiece(board, 7, 5, { type: 'bishop', color: 'white' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const kingsideMoves = moves.filter(m => m.isCastling && m.to.col === 6 && m.from.row === 7);
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow kingside castling when piece is in the way at col 6', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 7, { type: 'rook', color: 'white' });
      placePiece(board, 7, 6, { type: 'knight', color: 'white' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const kingsideMoves = moves.filter(m => m.isCastling && m.to.col === 6 && m.from.row === 7);
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow kingside castling when whiteKingside right is false', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 7, { type: 'rook', color: 'white' });

      const rights: CastlingRights = { ...fullCastlingRights(), whiteKingside: false };
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const kingsideMoves = moves.filter(m => m.isCastling && m.to.col === 6 && m.from.row === 7);
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow kingside castling when king passes through attacked square (col 5)', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 7, { type: 'rook', color: 'white' });
      // Black rook attacks col 5 on row 7
      placePiece(board, 0, 5, { type: 'rook', color: 'black' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const kingsideMoves = moves.filter(m => m.isCastling && m.to.col === 6 && m.from.row === 7);
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow kingside castling when king lands on attacked square (col 6)', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 7, { type: 'rook', color: 'white' });
      // Black rook attacks col 6 on row 7
      placePiece(board, 0, 6, { type: 'rook', color: 'black' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const kingsideMoves = moves.filter(m => m.isCastling && m.to.col === 6 && m.from.row === 7);
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow kingside castling when king is in check', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 7, { type: 'rook', color: 'white' });
      // Black rook attacks king's current square (col 4)
      placePiece(board, 0, 4, { type: 'rook', color: 'black' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const kingsideMoves = moves.filter(m => m.isCastling && m.to.col === 6 && m.from.row === 7);
      expect(kingsideMoves.length).toBe(0);
    });
  });

  describe('White queenside castling', () => {
    it('should allow queenside castling when path is clear and rights intact', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 0, { type: 'rook', color: 'white' });
      // cols 1, 2, 3 are empty

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 7);
      expect(queensideMoves.length).toBeGreaterThanOrEqual(1);
    });

    it('should not allow queenside castling when piece is in the way at col 1', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 0, { type: 'rook', color: 'white' });
      placePiece(board, 7, 1, { type: 'knight', color: 'white' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 7);
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow queenside castling when piece is in the way at col 2', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 0, { type: 'rook', color: 'white' });
      placePiece(board, 7, 2, { type: 'bishop', color: 'white' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 7);
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow queenside castling when piece is in the way at col 3', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 0, { type: 'rook', color: 'white' });
      placePiece(board, 7, 3, { type: 'queen', color: 'white' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 7);
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow queenside castling when whiteQueenside right is false', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 0, { type: 'rook', color: 'white' });

      const rights: CastlingRights = { ...fullCastlingRights(), whiteQueenside: false };
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 7);
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow queenside castling when king passes through attacked square (col 3)', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 0, { type: 'rook', color: 'white' });
      placePiece(board, 0, 3, { type: 'rook', color: 'black' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 7);
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow queenside castling when king lands on attacked square (col 2)', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 0, { type: 'rook', color: 'white' });
      placePiece(board, 0, 2, { type: 'rook', color: 'black' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 7);
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow queenside castling when king is in check', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 0, { type: 'rook', color: 'white' });
      placePiece(board, 0, 4, { type: 'rook', color: 'black' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 7);
      expect(queensideMoves.length).toBe(0);
    });
  });

  describe('Black kingside castling', () => {
    it('should allow kingside castling when path is clear and rights intact', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 7, { type: 'rook', color: 'black' });
      // cols 5 and 6 are empty

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const kingsideMoves = moves.filter(m => m.isCastling && m.to.col === 6 && m.from.row === 0);
      expect(kingsideMoves.length).toBeGreaterThanOrEqual(1);
    });

    it('should not allow kingside castling when piece is in the way at col 5', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 7, { type: 'rook', color: 'black' });
      placePiece(board, 0, 5, { type: 'bishop', color: 'black' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const kingsideMoves = moves.filter(m => m.isCastling && m.to.col === 6 && m.from.row === 0);
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow kingside castling when piece is in the way at col 6', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 7, { type: 'rook', color: 'black' });
      placePiece(board, 0, 6, { type: 'knight', color: 'black' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const kingsideMoves = moves.filter(m => m.isCastling && m.to.col === 6 && m.from.row === 0);
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow kingside castling when blackKingside right is false', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 7, { type: 'rook', color: 'black' });

      const rights: CastlingRights = { ...fullCastlingRights(), blackKingside: false };
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const kingsideMoves = moves.filter(m => m.isCastling && m.to.col === 6 && m.from.row === 0);
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow kingside castling when king passes through attacked square (col 5)', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 7, { type: 'rook', color: 'black' });
      // White rook attacks col 5 on row 0
      placePiece(board, 7, 5, { type: 'rook', color: 'white' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const kingsideMoves = moves.filter(m => m.isCastling && m.to.col === 6 && m.from.row === 0);
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow kingside castling when king lands on attacked square (col 6)', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 7, { type: 'rook', color: 'black' });
      // White rook attacks col 6 on row 0
      placePiece(board, 7, 6, { type: 'rook', color: 'white' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const kingsideMoves = moves.filter(m => m.isCastling && m.to.col === 6 && m.from.row === 0);
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow kingside castling when king is in check', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 7, { type: 'rook', color: 'black' });
      // White rook attacks king's current square (col 4)
      placePiece(board, 7, 4, { type: 'rook', color: 'white' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const kingsideMoves = moves.filter(m => m.isCastling && m.to.col === 6 && m.from.row === 0);
      expect(kingsideMoves.length).toBe(0);
    });
  });

  describe('Black queenside castling', () => {
    it('should allow queenside castling when path is clear and rights intact', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 0, { type: 'rook', color: 'black' });
      // cols 1, 2, 3 are empty

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 0);
      expect(queensideMoves.length).toBeGreaterThanOrEqual(1);
    });

    it('should not allow queenside castling when piece is in the way at col 1', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 0, { type: 'rook', color: 'black' });
      placePiece(board, 0, 1, { type: 'knight', color: 'black' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 0);
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow queenside castling when piece is in the way at col 2', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 0, { type: 'rook', color: 'black' });
      placePiece(board, 0, 2, { type: 'bishop', color: 'black' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 0);
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow queenside castling when piece is in the way at col 3', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 0, { type: 'rook', color: 'black' });
      placePiece(board, 0, 3, { type: 'queen', color: 'black' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 0);
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow queenside castling when blackQueenside right is false', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 0, { type: 'rook', color: 'black' });

      const rights: CastlingRights = { ...fullCastlingRights(), blackQueenside: false };
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 0);
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow queenside castling when king passes through attacked square (col 3)', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 0, { type: 'rook', color: 'black' });
      placePiece(board, 7, 3, { type: 'rook', color: 'white' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 0);
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow queenside castling when king lands on attacked square (col 2)', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 0, { type: 'rook', color: 'black' });
      placePiece(board, 7, 2, { type: 'rook', color: 'white' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 0);
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow queenside castling when king is in check', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 0, { type: 'rook', color: 'black' });
      placePiece(board, 7, 4, { type: 'rook', color: 'white' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 0);
      expect(queensideMoves.length).toBe(0);
    });
  });

  describe('Both castling options simultaneously', () => {
    it('should allow both white castling options when both paths are clear', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 0, { type: 'rook', color: 'white' });
      placePiece(board, 7, 7, { type: 'rook', color: 'white' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const castlingMoves = moves.filter(m => m.isCastling && m.from.row === 7);
      expect(castlingMoves.length).toBeGreaterThanOrEqual(2);
    });

    it('should allow both black castling options when both paths are clear', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 0, { type: 'rook', color: 'black' });
      placePiece(board, 0, 7, { type: 'rook', color: 'black' });

      const rights = fullCastlingRights();
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const castlingMoves = moves.filter(m => m.isCastling && m.from.row === 0);
      expect(castlingMoves.length).toBeGreaterThanOrEqual(2);
    });

    it('should return no castling moves when all rights are revoked', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 0, { type: 'rook', color: 'white' });
      placePiece(board, 7, 7, { type: 'rook', color: 'white' });

      const rights = noCastlingRights();
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const castlingMoves = moves.filter(m => m.isCastling);
      expect(castlingMoves.length).toBe(0);
    });
  });

  describe('Rook has moved (rights revoked)', () => {
    it('should not allow white kingside castling when kingside rook has moved (right revoked)', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      // Rook still present but rights revoked simulating rook having moved
      placePiece(board, 7, 7, { type: 'rook', color: 'white' });

      const rights: CastlingRights = { ...fullCastlingRights(), whiteKingside: false };
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const kingsideMoves = moves.filter(m => m.isCastling && m.to.col === 6 && m.from.row === 7);
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow white queenside castling when queenside rook has moved (right revoked)', () => {
      const board = createEmptyBoard();
      placePiece(board, 7, 4, { type: 'king', color: 'white' });
      placePiece(board, 7, 0, { type: 'rook', color: 'white' });

      const rights: CastlingRights = { ...fullCastlingRights(), whiteQueenside: false };
      const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 7);
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow black kingside castling when kingside rook has moved (right revoked)', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 7, { type: 'rook', color: 'black' });

      const rights: CastlingRights = { ...fullCastlingRights(), blackKingside: false };
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const kingsideMoves = moves.filter(m => m.isCastling && m.to.col === 6 && m.from.row === 0);
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow black queenside castling when queenside rook has moved (right revoked)', () => {
      const board = createEmptyBoard();
      placePiece(board, 0, 4, { type: 'king', color: 'black' });
      placePiece(board, 0, 0, { type: 'rook', color: 'black' });

      const rights: CastlingRights = { ...fullCastlingRights(), blackQueenside: false };
      const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

      const queensideMoves = moves.filter(m => m.isCastling && m.to.col === 2 && m.from.row === 0);
      expect(queensideMoves.length).toBe(0);
    });
  });
});

describe('getLegalMoves - castling integration', () => {
  it('should include white kingside castling in legal moves for the king', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 7, 7, { type: 'rook', color: 'white' });

    const rights = fullCastlingRights();
    const kingPos: Position = { row: 7, col: 4 };
    const moves = getLegalMoves(board, kingPos, null, rights);

    const castlingMoves = moves.filter(m => m.isCastling && m.to.col === 6);
    expect(castlingMoves.length).toBeGreaterThanOrEqual(1);
  });

  it('should include white queenside castling in legal moves for the king', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 7, 0, { type: 'rook', color: 'white' });

    const rights = fullCastlingRights();
    const kingPos: Position = { row: 7, col: 4 };
    const moves = getLegalMoves(board, kingPos, null, rights);

    const castlingMoves = moves.filter(m => m.isCastling && m.to.col === 2);
    expect(castlingMoves.length).toBeGreaterThanOrEqual(1);
  });

  it('should include black kingside castling in legal moves for the king', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 4, { type: 'king', color: 'black' });
    placePiece(board, 0, 7, { type: 'rook', color: 'black' });

    const rights = fullCastlingRights();
    const kingPos: Position = { row: 0, col: 4 };
    const moves = getLegalMoves(board, kingPos, null, rights);

    const castlingMoves = moves.filter(m => m.isCastling && m.to.col === 6);
    expect(castlingMoves.length).toBeGreaterThanOrEqual(1);
  });

  it('should include black queenside castling in legal moves for the king', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 4, { type: 'king', color: 'black' });
    placePiece(board, 0, 0, { type: 'rook', color: 'black' });

    const rights = fullCastlingRights();
    const kingPos: Position = { row: 0, col: 4 };
    const moves = getLegalMoves(board, kingPos, null, rights);

    const castlingMoves = moves.filter(m => m.isCastling && m.to.col === 2);
    expect(castlingMoves.length).toBeGreaterThanOrEqual(1);
  });

  it('should not include white kingside castling when blocked', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 7, 7, { type: 'rook', color: 'white' });
    placePiece(board, 7, 5, { type: 'bishop', color: 'white' });

    const rights = fullCastlingRights();
    const kingPos: Position = { row: 7, col: 4 };
    const moves = getLegalMoves(board, kingPos, null, rights);

    const castlingMoves = moves.filter(m => m.isCastling && m.to.col === 6);
    expect(castlingMoves.length).toBe(0);
  });

  it('should not include white queenside castling when blocked', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 7, 0, { type: 'rook', color: 'white' });
    placePiece(board, 7, 3, { type: 'queen', color: 'white' });

    const rights = fullCastlingRights();
    const kingPos: Position = { row: 7, col: 4 };
    const moves = getLegalMoves(board, kingPos, null, rights);

    const castlingMoves = moves.filter(m => m.isCastling && m.to.col === 2);
    expect(castlingMoves.length).toBe(0);
  });

  it('should not include castling moves when rights are revoked', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 7, 0, { type: 'rook', color: 'white' });
    placePiece(board, 7, 7, { type: 'rook', color: 'white' });

    const rights = noCastlingRights();
    const kingPos: Position = { row: 7, col: 4 };
    const moves = getLegalMoves(board, kingPos, null, rights);

    const castlingMoves = moves.filter(m => m.isCastling);
    expect(castlingMoves.length).toBe(0);
  });

  it('should not include castling when king is in check', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 7, 0, { type: 'rook', color: 'white' });
    placePiece(board, 7, 7, { type: 'rook', color: 'white' });
    // Black rook gives check on col 4
    placePiece(board, 0, 4, { type: 'rook', color: 'black' });

    const rights = fullCastlingRights();
    const kingPos: Position = { row: 7, col: 4 };
    const moves = getLegalMoves(board, kingPos, null, rights);

    const castlingMoves = moves.filter(m => m.isCastling);
    expect(castlingMoves.length).toBe(0);
  });
});

describe('Castling move structure', () => {
  it('white kingside castling move should have correct from and to positions', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 7, 7, { type: 'rook', color: 'white' });

    const rights = fullCastlingRights();
    const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

    const kingsideMove = moves.find(m => m.isCastling && m.to.col === 6 && m.from.row === 7);
    expect(kingsideMove).toBeDefined();
    if (kingsideMove) {
      expect(kingsideMove.from).toEqual({ row: 7, col: 4 });
      expect(kingsideMove.to).toEqual({ row: 7, col: 6 });
      expect(kingsideMove.isCastling).toBe(true);
    }
  });

  it('white queenside castling move should have correct from and to positions', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 7, 0, { type: 'rook', color: 'white' });

    const rights = fullCastlingRights();
    const moves = getCastlingMoves(board, 'white', rights, isSquareAttacked);

    const queensideMove = moves.find(m => m.isCastling && m.to.col === 2 && m.from.row === 7);
    expect(queensideMove).toBeDefined();
    if (queensideMove) {
      expect(queensideMove.from).toEqual({ row: 7, col: 4 });
      expect(queensideMove.to).toEqual({ row: 7, col: 2 });
      expect(queensideMove.isCastling).toBe(true);
    }
  });

  it('black kingside castling move should have correct from and to positions', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 4, { type: 'king', color: 'black' });
    placePiece(board, 0, 7, { type: 'rook', color: 'black' });

    const rights = fullCastlingRights();
    const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

    const kingsideMove = moves.find(m => m.isCastling && m.to.col === 6 && m.from.row === 0);
    expect(kingsideMove).toBeDefined();
    if (kingsideMove) {
      expect(kingsideMove.from).toEqual({ row: 0, col: 4 });
      expect(kingsideMove.to).toEqual({ row: 0, col: 6 });
      expect(kingsideMove.isCastling).toBe(true);
    }
  });

  it('black queenside castling move should have correct from and to positions', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 4, { type: 'king', color: 'black' });
    placePiece(board, 0, 0, { type: 'rook', color: 'black' });

    const rights = fullCastlingRights();
    const moves = getCastlingMoves(board, 'black', rights, isSquareAttacked);

    const queensideMove = moves.find(m => m.isCastling && m.to.col === 2 && m.from.row === 0);
    expect(queensideMove).toBeDefined();
    if (queensideMove) {
      expect(queensideMove.from).toEqual({ row: 0, col: 4 });
      expect(queensideMove.to).toEqual({ row: 0, col: 2 });
      expect(queensideMove.isCastling).toBe(true);
    }
  });
});