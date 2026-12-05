// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { createInitialBoard } from '../types';
import type { Board, Position, CastlingRights, Move, Piece } from '../types';
import {
  getPseudoLegalMoves,
  getPawnMoves,
  getRookMoves,
  getKnightMoves,
  getBishopMoves,
  getQueenMoves,
  getKingMoves,
} from '../moveGeneration';

// Helper: create empty board
function emptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

// Helper: place a piece on a board
function placePiece(board: Board, row: number, col: number, piece: Piece): Board {
  board[row][col] = piece;
  return board;
}

const defaultCastlingRights: CastlingRights = {
  whiteKingside: false,
  whiteQueenside: false,
  blackKingside: false,
  blackQueenside: false,
};

function sortMoves(moves: Move[]): Move[] {
  return [...moves].sort((a, b) => {
    if (a.to.row !== b.to.row) return a.to.row - b.to.row;
    return a.to.col - b.to.col;
  });
}

function toSquares(moves: Move[]): Array<{ row: number; col: number }> {
  return sortMoves(moves).map((m) => ({ row: m.to.row, col: m.to.col }));
}

describe('Pawn moves', () => {
  it('White pawn single advance from non-start row', () => {
    const board = emptyBoard();
    placePiece(board, 4, 3, { type: 'pawn', color: 'white' });
    const pos: Position = { row: 4, col: 3 };
    const moves = getPawnMoves(board, pos, null);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 3, col: 3 });
    expect(squares).not.toContainEqual({ row: 2, col: 3 });
  });

  it('White pawn double advance from start row (row 6)', () => {
    const board = emptyBoard();
    placePiece(board, 6, 4, { type: 'pawn', color: 'white' });
    const pos: Position = { row: 6, col: 4 };
    const moves = getPawnMoves(board, pos, null);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 5, col: 4 });
    expect(squares).toContainEqual({ row: 4, col: 4 });
  });

  it('White pawn cannot double advance if first square blocked', () => {
    const board = emptyBoard();
    placePiece(board, 6, 4, { type: 'pawn', color: 'white' });
    placePiece(board, 5, 4, { type: 'pawn', color: 'black' });
    const pos: Position = { row: 6, col: 4 };
    const moves = getPawnMoves(board, pos, null);
    const squares = toSquares(moves);
    expect(squares).not.toContainEqual({ row: 5, col: 4 });
    expect(squares).not.toContainEqual({ row: 4, col: 4 });
  });

  it('White pawn cannot advance if blocked by own piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 3, { type: 'pawn', color: 'white' });
    placePiece(board, 3, 3, { type: 'rook', color: 'white' });
    const pos: Position = { row: 4, col: 3 };
    const moves = getPawnMoves(board, pos, null);
    const squares = toSquares(moves);
    expect(squares).not.toContainEqual({ row: 3, col: 3 });
  });

  it('Black pawn single advance from non-start row', () => {
    const board = emptyBoard();
    placePiece(board, 3, 4, { type: 'pawn', color: 'black' });
    const pos: Position = { row: 3, col: 4 };
    const moves = getPawnMoves(board, pos, null);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 4, col: 4 });
    expect(squares).not.toContainEqual({ row: 5, col: 4 });
  });

  it('Black pawn double advance from start row (row 1)', () => {
    const board = emptyBoard();
    placePiece(board, 1, 4, { type: 'pawn', color: 'black' });
    const pos: Position = { row: 1, col: 4 };
    const moves = getPawnMoves(board, pos, null);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 2, col: 4 });
    expect(squares).toContainEqual({ row: 3, col: 4 });
  });

  it('Black pawn cannot double advance if first square blocked', () => {
    const board = emptyBoard();
    placePiece(board, 1, 4, { type: 'pawn', color: 'black' });
    placePiece(board, 2, 4, { type: 'pawn', color: 'white' });
    const pos: Position = { row: 1, col: 4 };
    const moves = getPawnMoves(board, pos, null);
    const squares = toSquares(moves);
    expect(squares).not.toContainEqual({ row: 2, col: 4 });
    expect(squares).not.toContainEqual({ row: 3, col: 4 });
  });

  it('White pawn diagonal capture', () => {
    const board = emptyBoard();
    placePiece(board, 4, 3, { type: 'pawn', color: 'white' });
    placePiece(board, 3, 2, { type: 'rook', color: 'black' });
    placePiece(board, 3, 4, { type: 'bishop', color: 'black' });
    const pos: Position = { row: 4, col: 3 };
    const moves = getPawnMoves(board, pos, null);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 3, col: 2 });
    expect(squares).toContainEqual({ row: 3, col: 4 });
  });

  it('White pawn cannot capture own pieces diagonally', () => {
    const board = emptyBoard();
    placePiece(board, 4, 3, { type: 'pawn', color: 'white' });
    placePiece(board, 3, 2, { type: 'rook', color: 'white' });
    const pos: Position = { row: 4, col: 3 };
    const moves = getPawnMoves(board, pos, null);
    const squares = toSquares(moves);
    expect(squares).not.toContainEqual({ row: 3, col: 2 });
  });

  it('Black pawn diagonal capture', () => {
    const board = emptyBoard();
    placePiece(board, 4, 3, { type: 'pawn', color: 'black' });
    placePiece(board, 5, 2, { type: 'rook', color: 'white' });
    placePiece(board, 5, 4, { type: 'bishop', color: 'white' });
    const pos: Position = { row: 4, col: 3 };
    const moves = getPawnMoves(board, pos, null);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 5, col: 2 });
    expect(squares).toContainEqual({ row: 5, col: 4 });
  });

  it('White pawn en passant capture to the left', () => {
    const board = emptyBoard();
    placePiece(board, 3, 4, { type: 'pawn', color: 'white' });
    placePiece(board, 3, 3, { type: 'pawn', color: 'black' });
    const enPassantTarget: Position = { row: 2, col: 3 };
    const pos: Position = { row: 3, col: 4 };
    const moves = getPawnMoves(board, pos, enPassantTarget);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 2, col: 3 });
    const epMove = moves.find((m) => m.to.row === 2 && m.to.col === 3);
    expect(epMove).toBeDefined();
    expect(epMove?.isEnPassant).toBe(true);
  });

  it('White pawn en passant capture to the right', () => {
    const board = emptyBoard();
    placePiece(board, 3, 4, { type: 'pawn', color: 'white' });
    placePiece(board, 3, 5, { type: 'pawn', color: 'black' });
    const enPassantTarget: Position = { row: 2, col: 5 };
    const pos: Position = { row: 3, col: 4 };
    const moves = getPawnMoves(board, pos, enPassantTarget);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 2, col: 5 });
    const epMove = moves.find((m) => m.to.row === 2 && m.to.col === 5);
    expect(epMove).toBeDefined();
    expect(epMove?.isEnPassant).toBe(true);
  });

  it('Black pawn en passant capture', () => {
    const board = emptyBoard();
    placePiece(board, 4, 3, { type: 'pawn', color: 'black' });
    placePiece(board, 4, 4, { type: 'pawn', color: 'white' });
    const enPassantTarget: Position = { row: 5, col: 4 };
    const pos: Position = { row: 4, col: 3 };
    const moves = getPawnMoves(board, pos, enPassantTarget);
    const epMove = moves.find((m) => m.to.row === 5 && m.to.col === 4);
    expect(epMove).toBeDefined();
    expect(epMove?.isEnPassant).toBe(true);
  });

  it('White pawn promotion flag on reaching row 0', () => {
    const board = emptyBoard();
    placePiece(board, 1, 4, { type: 'pawn', color: 'white' });
    const pos: Position = { row: 1, col: 4 };
    const moves = getPawnMoves(board, pos, null);
    const promoMove = moves.find((m) => m.to.row === 0 && m.to.col === 4);
    expect(promoMove).toBeDefined();
    expect(promoMove?.isPromotion).toBe(true);
  });

  it('Black pawn promotion flag on reaching row 7', () => {
    const board = emptyBoard();
    placePiece(board, 6, 4, { type: 'pawn', color: 'black' });
    const pos: Position = { row: 6, col: 4 };
    const moves = getPawnMoves(board, pos, null);
    const promoMove = moves.find((m) => m.to.row === 7 && m.to.col === 4);
    expect(promoMove).toBeDefined();
    expect(promoMove?.isPromotion).toBe(true);
  });
});

describe('Rook moves', () => {
  it('Rook in center of empty board has 14 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getRookMoves(board, pos);
    expect(moves.length).toBe(14);
  });

  it('Rook sliding horizontal and vertical', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getRookMoves(board, pos);
    const squares = toSquares(moves);
    // same row
    expect(squares).toContainEqual({ row: 4, col: 0 });
    expect(squares).toContainEqual({ row: 4, col: 7 });
    // same col
    expect(squares).toContainEqual({ row: 0, col: 4 });
    expect(squares).toContainEqual({ row: 7, col: 4 });
  });

  it('Rook blocked by own piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    placePiece(board, 4, 6, { type: 'pawn', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getRookMoves(board, pos);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 4, col: 5 });
    expect(squares).not.toContainEqual({ row: 4, col: 6 });
    expect(squares).not.toContainEqual({ row: 4, col: 7 });
  });

  it('Rook can capture enemy piece but not go further', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    placePiece(board, 4, 6, { type: 'pawn', color: 'black' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getRookMoves(board, pos);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 4, col: 6 });
    expect(squares).not.toContainEqual({ row: 4, col: 7 });
  });

  it('Rook does not move diagonally', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getRookMoves(board, pos);
    const squares = toSquares(moves);
    expect(squares).not.toContainEqual({ row: 3, col: 3 });
    expect(squares).not.toContainEqual({ row: 5, col: 5 });
  });

  it('Rook in corner has 14 moves', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, { type: 'rook', color: 'white' });
    const pos: Position = { row: 0, col: 0 };
    const moves = getRookMoves(board, pos);
    expect(moves.length).toBe(14);
  });
});

describe('Knight moves', () => {
  it('Knight in center has 8 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'knight', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getKnightMoves(board, pos);
    expect(moves.length).toBe(8);
  });

  it('Knight in corner has 2 moves', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, { type: 'knight', color: 'white' });
    const pos: Position = { row: 0, col: 0 };
    const moves = getKnightMoves(board, pos);
    expect(moves.length).toBe(2);
  });

  it('Knight L-shaped moves only', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'knight', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getKnightMoves(board, pos);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 2, col: 3 });
    expect(squares).toContainEqual({ row: 2, col: 5 });
    expect(squares).toContainEqual({ row: 3, col: 2 });
    expect(squares).toContainEqual({ row: 3, col: 6 });
    expect(squares).toContainEqual({ row: 5, col: 2 });
    expect(squares).toContainEqual({ row: 5, col: 6 });
    expect(squares).toContainEqual({ row: 6, col: 3 });
    expect(squares).toContainEqual({ row: 6, col: 5 });
  });

  it('Knight cannot land on own piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'knight', color: 'white' });
    placePiece(board, 2, 3, { type: 'pawn', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getKnightMoves(board, pos);
    const squares = toSquares(moves);
    expect(squares).not.toContainEqual({ row: 2, col: 3 });
  });

  it('Knight can capture enemy piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'knight', color: 'white' });
    placePiece(board, 2, 3, { type: 'pawn', color: 'black' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getKnightMoves(board, pos);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 2, col: 3 });
  });

  it('Knight jumps over pieces', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'knight', color: 'white' });
    // Fill all adjacent squares
    for (let r = 3; r <= 5; r++) {
      for (let c = 3; c <= 5; c++) {
        if (r !== 4 || c !== 4) {
          placePiece(board, r, c, { type: 'pawn', color: 'black' });
        }
      }
    }
    const pos: Position = { row: 4, col: 4 };
    const moves = getKnightMoves(board, pos);
    expect(moves.length).toBe(8);
  });
});

describe('Bishop moves', () => {
  it('Bishop in center of empty board has 13 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'bishop', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getBishopMoves(board, pos);
    expect(moves.length).toBe(13);
  });

  it('Bishop moves diagonally', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'bishop', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getBishopMoves(board, pos);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 0, col: 0 });
    expect(squares).toContainEqual({ row: 7, col: 7 });
    expect(squares).toContainEqual({ row: 1, col: 7 });
    expect(squares).toContainEqual({ row: 7, col: 1 });
  });

  it('Bishop does not move horizontally or vertically', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'bishop', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getBishopMoves(board, pos);
    const squares = toSquares(moves);
    expect(squares).not.toContainEqual({ row: 4, col: 5 });
    expect(squares).not.toContainEqual({ row: 5, col: 4 });
  });

  it('Bishop blocked by own piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'bishop', color: 'white' });
    placePiece(board, 2, 2, { type: 'pawn', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getBishopMoves(board, pos);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 3, col: 3 });
    expect(squares).not.toContainEqual({ row: 2, col: 2 });
    expect(squares).not.toContainEqual({ row: 1, col: 1 });
  });

  it('Bishop can capture enemy and not go further', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'bishop', color: 'white' });
    placePiece(board, 2, 2, { type: 'rook', color: 'black' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getBishopMoves(board, pos);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 2, col: 2 });
    expect(squares).not.toContainEqual({ row: 1, col: 1 });
  });
});

describe('Queen moves', () => {
  it('Queen in center of empty board has 27 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'queen', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getQueenMoves(board, pos);
    expect(moves.length).toBe(27);
  });

  it('Queen combines rook and bishop movement', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'queen', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getQueenMoves(board, pos);
    const squares = toSquares(moves);
    // rook-like
    expect(squares).toContainEqual({ row: 4, col: 0 });
    expect(squares).toContainEqual({ row: 0, col: 4 });
    // bishop-like
    expect(squares).toContainEqual({ row: 0, col: 0 });
    expect(squares).toContainEqual({ row: 7, col: 7 });
  });

  it('Queen blocked by own piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'queen', color: 'white' });
    placePiece(board, 4, 6, { type: 'pawn', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getQueenMoves(board, pos);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 4, col: 5 });
    expect(squares).not.toContainEqual({ row: 4, col: 6 });
    expect(squares).not.toContainEqual({ row: 4, col: 7 });
  });

  it('Queen captures enemy piece and stops', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'queen', color: 'white' });
    placePiece(board, 4, 6, { type: 'rook', color: 'black' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getQueenMoves(board, pos);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 4, col: 6 });
    expect(squares).not.toContainEqual({ row: 4, col: 7 });
  });
});

describe('King moves', () => {
  it('King in center has 8 moves on empty board', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'king', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getKingMoves(board, pos, defaultCastlingRights);
    expect(moves.length).toBe(8);
  });

  it('King in corner has 3 moves', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, { type: 'king', color: 'white' });
    const pos: Position = { row: 0, col: 0 };
    const moves = getKingMoves(board, pos, defaultCastlingRights);
    expect(moves.length).toBe(3);
  });

  it('King moves one step in all 8 directions', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'king', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getKingMoves(board, pos, defaultCastlingRights);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 3, col: 3 });
    expect(squares).toContainEqual({ row: 3, col: 4 });
    expect(squares).toContainEqual({ row: 3, col: 5 });
    expect(squares).toContainEqual({ row: 4, col: 3 });
    expect(squares).toContainEqual({ row: 4, col: 5 });
    expect(squares).toContainEqual({ row: 5, col: 3 });
    expect(squares).toContainEqual({ row: 5, col: 4 });
    expect(squares).toContainEqual({ row: 5, col: 5 });
  });

  it('King cannot move to square occupied by own piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'king', color: 'white' });
    placePiece(board, 3, 3, { type: 'pawn', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getKingMoves(board, pos, defaultCastlingRights);
    const squares = toSquares(moves);
    expect(squares).not.toContainEqual({ row: 3, col: 3 });
  });

  it('King can capture adjacent enemy piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'king', color: 'white' });
    placePiece(board, 3, 3, { type: 'pawn', color: 'black' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getKingMoves(board, pos, defaultCastlingRights);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 3, col: 3 });
  });

  it('White kingside castling', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 7, 7, { type: 'rook', color: 'white' });
    const pos: Position = { row: 7, col: 4 };
    const castlingRights: CastlingRights = {
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    };
    const moves = getKingMoves(board, pos, castlingRights);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 6);
    expect(castleMove).toBeDefined();
  });

  it('White queenside castling', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 7, 0, { type: 'rook', color: 'white' });
    const pos: Position = { row: 7, col: 4 };
    const castlingRights: CastlingRights = {
      whiteKingside: false,
      whiteQueenside: true,
      blackKingside: false,
      blackQueenside: false,
    };
    const moves = getKingMoves(board, pos, castlingRights);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 2);
    expect(castleMove).toBeDefined();
  });

  it('Castling not available if squares between king and rook are occupied', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 7, 7, { type: 'rook', color: 'white' });
    placePiece(board, 7, 5, { type: 'bishop', color: 'white' });
    const pos: Position = { row: 7, col: 4 };
    const castlingRights: CastlingRights = {
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    };
    const moves = getKingMoves(board, pos, castlingRights);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 6);
    expect(castleMove).toBeUndefined();
  });

  it('Black kingside castling', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, { type: 'king', color: 'black' });
    placePiece(board, 0, 7, { type: 'rook', color: 'black' });
    const pos: Position = { row: 0, col: 4 };
    const castlingRights: CastlingRights = {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: true,
      blackQueenside: false,
    };
    const moves = getKingMoves(board, pos, castlingRights);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 6);
    expect(castleMove).toBeDefined();
  });

  it('Black queenside castling', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, { type: 'king', color: 'black' });
    placePiece(board, 0, 0, { type: 'rook', color: 'black' });
    const pos: Position = { row: 0, col: 4 };
    const castlingRights: CastlingRights = {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: true,
    };
    const moves = getKingMoves(board, pos, castlingRights);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 2);
    expect(castleMove).toBeDefined();
  });
});

describe('getPseudoLegalMoves dispatcher', () => {
  it('Dispatches to pawn moves for pawn piece', () => {
    const board = emptyBoard();
    placePiece(board, 6, 4, { type: 'pawn', color: 'white' });
    const pos: Position = { row: 6, col: 4 };
    const moves = getPseudoLegalMoves(board, pos, null, defaultCastlingRights);
    expect(moves.length).toBeGreaterThan(0);
    const squares = toSquares(moves);
    expect(squares).toContainEqual({ row: 5, col: 4 });
    expect(squares).toContainEqual({ row: 4, col: 4 });
  });

  it('Dispatches to rook moves for rook piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getPseudoLegalMoves(board, pos, null, defaultCastlingRights);
    expect(moves.length).toBe(14);
  });

  it('Dispatches to knight moves for knight piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'knight', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getPseudoLegalMoves(board, pos, null, defaultCastlingRights);
    expect(moves.length).toBe(8);
  });

  it('Dispatches to bishop moves for bishop piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'bishop', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getPseudoLegalMoves(board, pos, null, defaultCastlingRights);
    expect(moves.length).toBe(13);
  });

  it('Dispatches to queen moves for queen piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'queen', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getPseudoLegalMoves(board, pos, null, defaultCastlingRights);
    expect(moves.length).toBe(27);
  });

  it('Dispatches to king moves for king piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, { type: 'king', color: 'white' });
    const pos: Position = { row: 4, col: 4 };
    const moves = getPseudoLegalMoves(board, pos, null, defaultCastlingRights);
    expect(moves.length).toBe(8);
  });

  it('Returns empty array for empty square', () => {
    const board = emptyBoard();
    const pos: Position = { row: 4, col: 4 };
    const moves = getPseudoLegalMoves(board, pos, null, defaultCastlingRights);
    expect(moves).toEqual([]);
  });
});

describe('Initial board state', () => {
  it('createInitialBoard places all pieces correctly', () => {
    const board = createInitialBoard();
    // Black back rank row 0
    expect(board[0][0]).toEqual({ type: 'rook', color: 'black' });
    expect(board[0][1]).toEqual({ type: 'knight', color: 'black' });
    expect(board[0][2]).toEqual({ type: 'bishop', color: 'black' });
    expect(board[0][3]).toEqual({ type: 'queen', color: 'black' });
    expect(board[0][4]).toEqual({ type: 'king', color: 'black' });
    expect(board[0][5]).toEqual({ type: 'bishop', color: 'black' });
    expect(board[0][6]).toEqual({ type: 'knight', color: 'black' });
    expect(board[0][7]).toEqual({ type: 'rook', color: 'black' });
    // Black pawns row 1
    for (let col = 0; col <= 7; col++) {
      expect(board[1][col]).toEqual({ type: 'pawn', color: 'black' });
    }
    // White pawns row 6
    for (let col = 0; col <= 7; col++) {
      expect(board[6][col]).toEqual({ type: 'pawn', color: 'white' });
    }
    // White back rank row 7
    expect(board[7][0]).toEqual({ type: 'rook', color: 'white' });
    expect(board[7][1]).toEqual({ type: 'knight', color: 'white' });
    expect(board[7][2]).toEqual({ type: 'bishop', color: 'white' });
    expect(board[7][3]).toEqual({ type: 'queen', color: 'white' });
    expect(board[7][4]).toEqual({ type: 'king', color: 'white' });
    expect(board[7][5]).toEqual({ type: 'bishop', color: 'white' });
    expect(board[7][6]).toEqual({ type: 'knight', color: 'white' });
    expect(board[7][7]).toEqual({ type: 'rook', color: 'white' });
    // Middle rows empty
    for (let row = 2; row <= 5; row++) {
      for (let col = 0; col <= 7; col++) {
        expect(board[row][col]).toBeNull();
      }
    }
  });
});