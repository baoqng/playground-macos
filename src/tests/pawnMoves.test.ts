// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import type { Piece, Position, Move } from '../types';
import { getPawnMoves } from '../moves/pawnMoves';

// CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)

function emptyBoard(): (Piece | null)[][] {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

function findMove(moves: Move[], toRow: number, toCol: number): Move | undefined {
  return moves.find((m) => m.to.row === toRow && m.to.col === toCol);
}

describe('getPawnMoves', () => {
  // ─── WHITE PAWN TESTS ───────────────────────────────────────────────

  describe('white pawn single advance', () => {
    it('advances one square forward (row decreases)', () => {
      const board = emptyBoard();
      board[4][3] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 4, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const singleAdvance = findMove(moves, 3, 3);
      expect(singleAdvance).toBeDefined();
    });

    it('does not advance if blocked by a piece', () => {
      const board = emptyBoard();
      board[4][3] = { type: 'pawn', color: 'white' };
      board[3][3] = { type: 'pawn', color: 'black' };
      const position: Position = { row: 4, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const singleAdvance = findMove(moves, 3, 3);
      expect(singleAdvance).toBeUndefined();
    });
  });

  describe('white pawn double advance from starting row', () => {
    it('can advance two squares from row 6 (white starting row)', () => {
      const board = emptyBoard();
      board[6][3] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 6, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const doubleAdvance = findMove(moves, 4, 3);
      expect(doubleAdvance).toBeDefined();
    });

    it('single advance is also available from starting row', () => {
      const board = emptyBoard();
      board[6][3] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 6, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const singleAdvance = findMove(moves, 5, 3);
      expect(singleAdvance).toBeDefined();
    });

    it('cannot double advance if single square is blocked', () => {
      const board = emptyBoard();
      board[6][3] = { type: 'pawn', color: 'white' };
      board[5][3] = { type: 'pawn', color: 'black' };
      const position: Position = { row: 6, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const doubleAdvance = findMove(moves, 4, 3);
      expect(doubleAdvance).toBeUndefined();
    });

    it('cannot double advance if destination is blocked', () => {
      const board = emptyBoard();
      board[6][3] = { type: 'pawn', color: 'white' };
      board[4][3] = { type: 'pawn', color: 'black' };
      const position: Position = { row: 6, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const doubleAdvance = findMove(moves, 4, 3);
      expect(doubleAdvance).toBeUndefined();
    });

    it('cannot double advance from non-starting row', () => {
      const board = emptyBoard();
      board[5][3] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 5, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const doubleAdvance = findMove(moves, 3, 3);
      expect(doubleAdvance).toBeUndefined();
    });
  });

  describe('white pawn diagonal captures', () => {
    it('can capture diagonally to the left', () => {
      const board = emptyBoard();
      board[4][3] = { type: 'pawn', color: 'white' };
      board[3][2] = { type: 'pawn', color: 'black' };
      const position: Position = { row: 4, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const capture = findMove(moves, 3, 2);
      expect(capture).toBeDefined();
    });

    it('can capture diagonally to the right', () => {
      const board = emptyBoard();
      board[4][3] = { type: 'pawn', color: 'white' };
      board[3][4] = { type: 'pawn', color: 'black' };
      const position: Position = { row: 4, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const capture = findMove(moves, 3, 4);
      expect(capture).toBeDefined();
    });

    it('cannot capture diagonally if no enemy piece is there', () => {
      const board = emptyBoard();
      board[4][3] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 4, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const captureLeft = findMove(moves, 3, 2);
      const captureRight = findMove(moves, 3, 4);
      expect(captureLeft).toBeUndefined();
      expect(captureRight).toBeUndefined();
    });

    it('cannot capture a friendly piece diagonally', () => {
      const board = emptyBoard();
      board[4][3] = { type: 'pawn', color: 'white' };
      board[3][2] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 4, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const captureLeft = findMove(moves, 3, 2);
      expect(captureLeft).toBeUndefined();
    });
  });

  describe('white pawn en passant', () => {
    it('captures en passant to the left', () => {
      const board = emptyBoard();
      board[3][3] = { type: 'pawn', color: 'white' };
      board[3][2] = { type: 'pawn', color: 'black' };
      const enPassantTarget: Position = { row: 2, col: 2 };
      const position: Position = { row: 3, col: 3 };
      const moves = getPawnMoves(board, position, enPassantTarget);
      const epMove = moves.find(
        (m) => m.to.row === 2 && m.to.col === 2 && m.isEnPassant === true
      );
      expect(epMove).toBeDefined();
    });

    it('captures en passant to the right', () => {
      const board = emptyBoard();
      board[3][3] = { type: 'pawn', color: 'white' };
      board[3][4] = { type: 'pawn', color: 'black' };
      const enPassantTarget: Position = { row: 2, col: 4 };
      const position: Position = { row: 3, col: 3 };
      const moves = getPawnMoves(board, position, enPassantTarget);
      const epMove = moves.find(
        (m) => m.to.row === 2 && m.to.col === 4 && m.isEnPassant === true
      );
      expect(epMove).toBeDefined();
    });

    it('does not capture en passant when target does not match', () => {
      const board = emptyBoard();
      board[3][3] = { type: 'pawn', color: 'white' };
      board[3][4] = { type: 'pawn', color: 'black' };
      const enPassantTarget: Position = { row: 2, col: 2 };
      const position: Position = { row: 3, col: 3 };
      const moves = getPawnMoves(board, position, enPassantTarget);
      const epMoveRight = moves.find(
        (m) => m.to.row === 2 && m.to.col === 4 && m.isEnPassant === true
      );
      expect(epMoveRight).toBeUndefined();
    });

    it('does not produce en passant move when enPassantTarget is null', () => {
      const board = emptyBoard();
      board[3][3] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 3, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const epMove = moves.find((m) => m.isEnPassant === true);
      expect(epMove).toBeUndefined();
    });
  });

  describe('white pawn promotion', () => {
    it('promotes to queen when reaching row 0', () => {
      const board = emptyBoard();
      board[1][3] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 1, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const promotionMove = moves.find(
        (m) => m.to.row === 0 && m.to.col === 3 && m.promotion === 'queen'
      );
      expect(promotionMove).toBeDefined();
    });

    it('promotion move has promotion field set to queen', () => {
      const board = emptyBoard();
      board[1][4] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 1, col: 4 };
      const moves = getPawnMoves(board, position, null);
      const advanceMoves = moves.filter((m) => m.to.row === 0 && m.to.col === 4);
      expect(advanceMoves.length).toBeGreaterThan(0);
      advanceMoves.forEach((m) => {
        expect(m.promotion).toBe('queen');
      });
    });

    it('promotes via diagonal capture to queen', () => {
      const board = emptyBoard();
      board[1][3] = { type: 'pawn', color: 'white' };
      board[0][4] = { type: 'rook', color: 'black' };
      const position: Position = { row: 1, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const capturePromotion = moves.find(
        (m) => m.to.row === 0 && m.to.col === 4 && m.promotion === 'queen'
      );
      expect(capturePromotion).toBeDefined();
    });

    it('non-promotion advance does not have promotion field', () => {
      const board = emptyBoard();
      board[4][3] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 4, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const normalAdvance = findMove(moves, 3, 3);
      expect(normalAdvance).toBeDefined();
      expect(normalAdvance?.promotion).toBeUndefined();
    });
  });

  // ─── BLACK PAWN TESTS ───────────────────────────────────────────────

  describe('black pawn single advance', () => {
    it('advances one square forward (row increases)', () => {
      const board = emptyBoard();
      board[3][4] = { type: 'pawn', color: 'black' };
      const position: Position = { row: 3, col: 4 };
      const moves = getPawnMoves(board, position, null);
      const singleAdvance = findMove(moves, 4, 4);
      expect(singleAdvance).toBeDefined();
    });

    it('does not advance if blocked by a piece', () => {
      const board = emptyBoard();
      board[3][4] = { type: 'pawn', color: 'black' };
      board[4][4] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 3, col: 4 };
      const moves = getPawnMoves(board, position, null);
      const singleAdvance = findMove(moves, 4, 4);
      expect(singleAdvance).toBeUndefined();
    });
  });

  describe('black pawn double advance from starting row', () => {
    it('can advance two squares from row 1 (black starting row)', () => {
      const board = emptyBoard();
      board[1][4] = { type: 'pawn', color: 'black' };
      const position: Position = { row: 1, col: 4 };
      const moves = getPawnMoves(board, position, null);
      const doubleAdvance = findMove(moves, 3, 4);
      expect(doubleAdvance).toBeDefined();
    });

    it('single advance is also available from black starting row', () => {
      const board = emptyBoard();
      board[1][4] = { type: 'pawn', color: 'black' };
      const position: Position = { row: 1, col: 4 };
      const moves = getPawnMoves(board, position, null);
      const singleAdvance = findMove(moves, 2, 4);
      expect(singleAdvance).toBeDefined();
    });

    it('cannot double advance if single square is blocked', () => {
      const board = emptyBoard();
      board[1][4] = { type: 'pawn', color: 'black' };
      board[2][4] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 1, col: 4 };
      const moves = getPawnMoves(board, position, null);
      const doubleAdvance = findMove(moves, 3, 4);
      expect(doubleAdvance).toBeUndefined();
    });

    it('cannot double advance if destination is blocked', () => {
      const board = emptyBoard();
      board[1][4] = { type: 'pawn', color: 'black' };
      board[3][4] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 1, col: 4 };
      const moves = getPawnMoves(board, position, null);
      const doubleAdvance = findMove(moves, 3, 4);
      expect(doubleAdvance).toBeUndefined();
    });

    it('cannot double advance from non-starting row', () => {
      const board = emptyBoard();
      board[2][4] = { type: 'pawn', color: 'black' };
      const position: Position = { row: 2, col: 4 };
      const moves = getPawnMoves(board, position, null);
      const doubleAdvance = findMove(moves, 4, 4);
      expect(doubleAdvance).toBeUndefined();
    });
  });

  describe('black pawn diagonal captures', () => {
    it('can capture diagonally to the left (from black perspective)', () => {
      const board = emptyBoard();
      board[3][4] = { type: 'pawn', color: 'black' };
      board[4][3] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 3, col: 4 };
      const moves = getPawnMoves(board, position, null);
      const capture = findMove(moves, 4, 3);
      expect(capture).toBeDefined();
    });

    it('can capture diagonally to the right (from black perspective)', () => {
      const board = emptyBoard();
      board[3][4] = { type: 'pawn', color: 'black' };
      board[4][5] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 3, col: 4 };
      const moves = getPawnMoves(board, position, null);
      const capture = findMove(moves, 4, 5);
      expect(capture).toBeDefined();
    });

    it('cannot capture a friendly piece diagonally', () => {
      const board = emptyBoard();
      board[3][4] = { type: 'pawn', color: 'black' };
      board[4][3] = { type: 'pawn', color: 'black' };
      const position: Position = { row: 3, col: 4 };
      const moves = getPawnMoves(board, position, null);
      const captureLeft = findMove(moves, 4, 3);
      expect(captureLeft).toBeUndefined();
    });
  });

  describe('black pawn en passant', () => {
    it('captures en passant to the left', () => {
      const board = emptyBoard();
      board[4][4] = { type: 'pawn', color: 'black' };
      board[4][3] = { type: 'pawn', color: 'white' };
      const enPassantTarget: Position = { row: 5, col: 3 };
      const position: Position = { row: 4, col: 4 };
      const moves = getPawnMoves(board, position, enPassantTarget);
      const epMove = moves.find(
        (m) => m.to.row === 5 && m.to.col === 3 && m.isEnPassant === true
      );
      expect(epMove).toBeDefined();
    });

    it('captures en passant to the right', () => {
      const board = emptyBoard();
      board[4][4] = { type: 'pawn', color: 'black' };
      board[4][5] = { type: 'pawn', color: 'white' };
      const enPassantTarget: Position = { row: 5, col: 5 };
      const position: Position = { row: 4, col: 4 };
      const moves = getPawnMoves(board, position, enPassantTarget);
      const epMove = moves.find(
        (m) => m.to.row === 5 && m.to.col === 5 && m.isEnPassant === true
      );
      expect(epMove).toBeDefined();
    });

    it('does not produce en passant move when enPassantTarget is null', () => {
      const board = emptyBoard();
      board[4][4] = { type: 'pawn', color: 'black' };
      const position: Position = { row: 4, col: 4 };
      const moves = getPawnMoves(board, position, null);
      const epMove = moves.find((m) => m.isEnPassant === true);
      expect(epMove).toBeUndefined();
    });
  });

  describe('black pawn promotion', () => {
    it('promotes to queen when reaching row 7', () => {
      const board = emptyBoard();
      board[6][3] = { type: 'pawn', color: 'black' };
      const position: Position = { row: 6, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const promotionMove = moves.find(
        (m) => m.to.row === 7 && m.to.col === 3 && m.promotion === 'queen'
      );
      expect(promotionMove).toBeDefined();
    });

    it('promotion move has promotion field set to queen', () => {
      const board = emptyBoard();
      board[6][4] = { type: 'pawn', color: 'black' };
      const position: Position = { row: 6, col: 4 };
      const moves = getPawnMoves(board, position, null);
      const advanceMoves = moves.filter((m) => m.to.row === 7 && m.to.col === 4);
      expect(advanceMoves.length).toBeGreaterThan(0);
      advanceMoves.forEach((m) => {
        expect(m.promotion).toBe('queen');
      });
    });

    it('promotes via diagonal capture to queen', () => {
      const board = emptyBoard();
      board[6][3] = { type: 'pawn', color: 'black' };
      board[7][4] = { type: 'rook', color: 'white' };
      const position: Position = { row: 6, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const capturePromotion = moves.find(
        (m) => m.to.row === 7 && m.to.col === 4 && m.promotion === 'queen'
      );
      expect(capturePromotion).toBeDefined();
    });
  });

  // ─── EDGE CASES ─────────────────────────────────────────────────────

  describe('edge cases', () => {
    it('white pawn on column 0 has no left diagonal capture', () => {
      const board = emptyBoard();
      board[4][0] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 4, col: 0 };
      const moves = getPawnMoves(board, position, null);
      const outOfBounds = moves.find((m) => m.to.col < 0);
      expect(outOfBounds).toBeUndefined();
    });

    it('white pawn on column 7 has no right diagonal capture', () => {
      const board = emptyBoard();
      board[4][7] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 4, col: 7 };
      const moves = getPawnMoves(board, position, null);
      const outOfBounds = moves.find((m) => m.to.col > 7);
      expect(outOfBounds).toBeUndefined();
    });

    it('black pawn on column 0 has no left diagonal capture', () => {
      const board = emptyBoard();
      board[3][0] = { type: 'pawn', color: 'black' };
      const position: Position = { row: 3, col: 0 };
      const moves = getPawnMoves(board, position, null);
      const outOfBounds = moves.find((m) => m.to.col < 0);
      expect(outOfBounds).toBeUndefined();
    });

    it('black pawn on column 7 has no right diagonal capture', () => {
      const board = emptyBoard();
      board[3][7] = { type: 'pawn', color: 'black' };
      const position: Position = { row: 3, col: 7 };
      const moves = getPawnMoves(board, position, null);
      const outOfBounds = moves.find((m) => m.to.col > 7);
      expect(outOfBounds).toBeUndefined();
    });

    it('returns all moves as Move objects with from and to positions', () => {
      const board = emptyBoard();
      board[6][3] = { type: 'pawn', color: 'white' };
      const position: Position = { row: 6, col: 3 };
      const moves = getPawnMoves(board, position, null);
      moves.forEach((m) => {
        expect(m).toHaveProperty('from');
        expect(m).toHaveProperty('to');
        expect(m.from.row).toBe(6);
        expect(m.from.col).toBe(3);
      });
    });

    it('returns empty array when white pawn is completely blocked', () => {
      const board = emptyBoard();
      board[4][3] = { type: 'pawn', color: 'white' };
      board[3][3] = { type: 'rook', color: 'white' };
      const position: Position = { row: 4, col: 3 };
      const moves = getPawnMoves(board, position, null);
      const forwardMoves = moves.filter((m) => m.to.col === 3 && m.to.row < 4);
      expect(forwardMoves.length).toBe(0);
    });
  });
});