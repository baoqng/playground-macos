// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { Color, PieceType, type Piece, type Position, type Move, type Board, type CastlingRights, type GameContext } from '../types';
import { createInitialBoard } from '../boardSetup';
import { getEnPassantMoves, getCastlingMoves, applyPromotion } from '../specialMoves';
import { isSquareAttacked, getLegalMoves } from '../checkDetection';
import { applyMove, cloneBoard } from '../boardMutation';

// Helper to create an empty 8x8 board
function createEmptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

// Helper to place a piece on the board
function placePiece(board: Board, row: number, col: number, piece: Piece): void {
  board[row][col] = piece;
}

// Helper to create a default GameContext
function createGameContext(overrides?: Partial<GameContext>): GameContext {
  return {
    currentTurn: Color.White,
    castlingRights: {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    },
    enPassantTarget: null,
    moveHistory: [],
    ...overrides,
  };
}

// ─── EN PASSANT TESTS ────────────────────────────────────────────────────────

describe('getEnPassantMoves', () => {
  it('returns en passant capture for white pawn when target is set (capture to the right)', () => {
    const board = createEmptyBoard();
    // White pawn on row 3, col 4
    placePiece(board, 3, 4, { type: PieceType.Pawn, color: Color.White });
    // Black pawn on row 3, col 5 (just moved two squares, so target is row 2, col 5)
    placePiece(board, 3, 5, { type: PieceType.Pawn, color: Color.Black });

    const enPassantTarget: Position = { row: 2, col: 5 };
    const moves = getEnPassantMoves(board, { row: 3, col: 4 }, enPassantTarget);

    expect(moves.length).toBe(1);
    const { from, to, enPassant } = moves[0];
    expect(from).toEqual({ row: 3, col: 4 });
    expect(to).toEqual({ row: 2, col: 5 });
    expect(enPassant).toBe(true);
  });

  it('returns en passant capture for white pawn when target is set (capture to the left)', () => {
    const board = createEmptyBoard();
    // White pawn on row 3, col 4
    placePiece(board, 3, 4, { type: PieceType.Pawn, color: Color.White });
    // Black pawn on row 3, col 3 (just moved two squares, so target is row 2, col 3)
    placePiece(board, 3, 3, { type: PieceType.Pawn, color: Color.Black });

    const enPassantTarget: Position = { row: 2, col: 3 };
    const moves = getEnPassantMoves(board, { row: 3, col: 4 }, enPassantTarget);

    expect(moves.length).toBe(1);
    expect(moves[0].to).toEqual({ row: 2, col: 3 });
    expect(moves[0].enPassant).toBe(true);
  });

  it('returns en passant capture for black pawn when target is set', () => {
    const board = createEmptyBoard();
    // Black pawn on row 4, col 3
    placePiece(board, 4, 3, { type: PieceType.Pawn, color: Color.Black });
    // White pawn on row 4, col 4 (just moved two squares, so target is row 5, col 4)
    placePiece(board, 4, 4, { type: PieceType.Pawn, color: Color.White });

    const enPassantTarget: Position = { row: 5, col: 4 };
    const moves = getEnPassantMoves(board, { row: 4, col: 3 }, enPassantTarget);

    expect(moves.length).toBe(1);
    expect(moves[0].from).toEqual({ row: 4, col: 3 });
    expect(moves[0].to).toEqual({ row: 5, col: 4 });
    expect(moves[0].enPassant).toBe(true);
  });

  it('returns empty array when enPassantTarget is null', () => {
    const board = createEmptyBoard();
    placePiece(board, 3, 4, { type: PieceType.Pawn, color: Color.White });

    const moves = getEnPassantMoves(board, { row: 3, col: 4 }, null);
    expect(moves).toHaveLength(0);
  });

  it('returns empty array when piece is not a pawn', () => {
    const board = createEmptyBoard();
    placePiece(board, 3, 4, { type: PieceType.Rook, color: Color.White });

    const enPassantTarget: Position = { row: 2, col: 5 };
    const moves = getEnPassantMoves(board, { row: 3, col: 4 }, enPassantTarget);
    expect(moves).toHaveLength(0);
  });

  it('returns empty array when en passant target column is not adjacent', () => {
    const board = createEmptyBoard();
    placePiece(board, 3, 4, { type: PieceType.Pawn, color: Color.White });

    // Target is two columns away — not adjacent
    const enPassantTarget: Position = { row: 2, col: 6 };
    const moves = getEnPassantMoves(board, { row: 3, col: 4 }, enPassantTarget);
    expect(moves).toHaveLength(0);
  });

  it('applies en passant move and removes the captured pawn', () => {
    const board = createEmptyBoard();
    // White king (needed to avoid check detection issues)
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });
    placePiece(board, 0, 4, { type: PieceType.King, color: Color.Black });
    // White pawn on row 3, col 4
    placePiece(board, 3, 4, { type: PieceType.Pawn, color: Color.White });
    // Black pawn on row 3, col 5 (just moved two squares)
    placePiece(board, 3, 5, { type: PieceType.Pawn, color: Color.Black });

    const enPassantTarget: Position = { row: 2, col: 5 };
    const ctx = createGameContext({ enPassantTarget });

    const move: Move = {
      from: { row: 3, col: 4 },
      to: { row: 2, col: 5 },
      enPassant: true,
    };

    const { board: newBoard } = applyMove(board, move, ctx);

    // White pawn should be on row 2, col 5
    expect(newBoard[2][5]).toEqual({ type: PieceType.Pawn, color: Color.White });
    // Original position should be empty
    expect(newBoard[3][4]).toBeNull();
    // The captured black pawn (row 3, col 5) should be removed
    expect(newBoard[3][5]).toBeNull();
  });
});

// ─── CASTLING TESTS ───────────────────────────────────────────────────────────

describe('getCastlingMoves', () => {
  it('returns kingside castling move for white when path is clear', () => {
    const board = createEmptyBoard();
    // Place white king and rook in correct positions
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });
    placePiece(board, 7, 7, { type: PieceType.Rook, color: Color.White });
    // Place black king to avoid issues
    placePiece(board, 0, 4, { type: PieceType.King, color: Color.Black });

    const castlingRights: CastlingRights = {
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    };

    const moves = getCastlingMoves(board, Color.White, castlingRights, isSquareAttacked);
    const kingsideMoves = moves.filter(m => m.castling === 'kingside');
    expect(kingsideMoves.length).toBe(1);
    expect(kingsideMoves[0].from).toEqual({ row: 7, col: 4 });
    expect(kingsideMoves[0].to).toEqual({ row: 7, col: 6 });
  });

  it('returns queenside castling move for white when path is clear', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });
    placePiece(board, 7, 0, { type: PieceType.Rook, color: Color.White });
    placePiece(board, 0, 4, { type: PieceType.King, color: Color.Black });

    const castlingRights: CastlingRights = {
      whiteKingside: false,
      whiteQueenside: true,
      blackKingside: false,
      blackQueenside: false,
    };

    const moves = getCastlingMoves(board, Color.White, castlingRights, isSquareAttacked);
    const queensideMoves = moves.filter(m => m.castling === 'queenside');
    expect(queensideMoves.length).toBe(1);
    expect(queensideMoves[0].from).toEqual({ row: 7, col: 4 });
    expect(queensideMoves[0].to).toEqual({ row: 7, col: 2 });
  });

  it('returns kingside castling move for black when path is clear', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 4, { type: PieceType.King, color: Color.Black });
    placePiece(board, 0, 7, { type: PieceType.Rook, color: Color.Black });
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });

    const castlingRights: CastlingRights = {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: true,
      blackQueenside: false,
    };

    const moves = getCastlingMoves(board, Color.Black, castlingRights, isSquareAttacked);
    const kingsideMoves = moves.filter(m => m.castling === 'kingside');
    expect(kingsideMoves.length).toBe(1);
    expect(kingsideMoves[0].from).toEqual({ row: 0, col: 4 });
    expect(kingsideMoves[0].to).toEqual({ row: 0, col: 6 });
  });

  it('returns queenside castling move for black when path is clear', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 4, { type: PieceType.King, color: Color.Black });
    placePiece(board, 0, 0, { type: PieceType.Rook, color: Color.Black });
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });

    const castlingRights: CastlingRights = {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: true,
    };

    const moves = getCastlingMoves(board, Color.Black, castlingRights, isSquareAttacked);
    const queensideMoves = moves.filter(m => m.castling === 'queenside');
    expect(queensideMoves.length).toBe(1);
    expect(queensideMoves[0].from).toEqual({ row: 0, col: 4 });
    expect(queensideMoves[0].to).toEqual({ row: 0, col: 2 });
  });

  it('excludes kingside castling when path is blocked', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });
    placePiece(board, 7, 7, { type: PieceType.Rook, color: Color.White });
    // Block the path
    placePiece(board, 7, 5, { type: PieceType.Bishop, color: Color.White });
    placePiece(board, 0, 4, { type: PieceType.King, color: Color.Black });

    const castlingRights: CastlingRights = {
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    };

    const moves = getCastlingMoves(board, Color.White, castlingRights, isSquareAttacked);
    const kingsideMoves = moves.filter(m => m.castling === 'kingside');
    expect(kingsideMoves.length).toBe(0);
  });

  it('excludes queenside castling when path is blocked', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });
    placePiece(board, 7, 0, { type: PieceType.Rook, color: Color.White });
    // Block the path
    placePiece(board, 7, 3, { type: PieceType.Queen, color: Color.White });
    placePiece(board, 0, 4, { type: PieceType.King, color: Color.Black });

    const castlingRights: CastlingRights = {
      whiteKingside: false,
      whiteQueenside: true,
      blackKingside: false,
      blackQueenside: false,
    };

    const moves = getCastlingMoves(board, Color.White, castlingRights, isSquareAttacked);
    const queensideMoves = moves.filter(m => m.castling === 'queenside');
    expect(queensideMoves.length).toBe(0);
  });

  it('excludes kingside castling when king is in check', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });
    placePiece(board, 7, 7, { type: PieceType.Rook, color: Color.White });
    // Black rook attacking the king's current square
    placePiece(board, 0, 4, { type: PieceType.Rook, color: Color.Black });
    placePiece(board, 0, 7, { type: PieceType.King, color: Color.Black });

    const castlingRights: CastlingRights = {
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    };

    const moves = getCastlingMoves(board, Color.White, castlingRights, isSquareAttacked);
    const kingsideMoves = moves.filter(m => m.castling === 'kingside');
    expect(kingsideMoves.length).toBe(0);
  });

  it('excludes kingside castling when king passes through attacked square', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });
    placePiece(board, 7, 7, { type: PieceType.Rook, color: Color.White });
    // Black rook attacking the square the king passes through (col 5)
    placePiece(board, 0, 5, { type: PieceType.Rook, color: Color.Black });
    placePiece(board, 0, 4, { type: PieceType.King, color: Color.Black });

    const castlingRights: CastlingRights = {
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    };

    const moves = getCastlingMoves(board, Color.White, castlingRights, isSquareAttacked);
    const kingsideMoves = moves.filter(m => m.castling === 'kingside');
    expect(kingsideMoves.length).toBe(0);
  });

  it('excludes kingside castling when castling right is false', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });
    placePiece(board, 7, 7, { type: PieceType.Rook, color: Color.White });
    placePiece(board, 0, 4, { type: PieceType.King, color: Color.Black });

    const castlingRights: CastlingRights = {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    };

    const moves = getCastlingMoves(board, Color.White, castlingRights, isSquareAttacked);
    const kingsideMoves = moves.filter(m => m.castling === 'kingside');
    expect(kingsideMoves.length).toBe(0);
  });

  it('applies white kingside castling and updates board positions', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });
    placePiece(board, 7, 7, { type: PieceType.Rook, color: Color.White });
    placePiece(board, 0, 4, { type: PieceType.King, color: Color.Black });

    const ctx = createGameContext({
      castlingRights: {
        whiteKingside: true,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      },
    });

    const move: Move = {
      from: { row: 7, col: 4 },
      to: { row: 7, col: 6 },
      castling: 'kingside',
    };

    const { board: newBoard, gameContext: newCtx } = applyMove(board, move, ctx);

    // King should be on g1 (row 7, col 6)
    expect(newBoard[7][6]).toEqual({ type: PieceType.King, color: Color.White });
    // Rook should be on f1 (row 7, col 5)
    expect(newBoard[7][5]).toEqual({ type: PieceType.Rook, color: Color.White });
    // Original squares should be empty
    expect(newBoard[7][4]).toBeNull();
    expect(newBoard[7][7]).toBeNull();
    // Castling rights for white should be revoked
    expect(newCtx.castlingRights.whiteKingside).toBe(false);
    expect(newCtx.castlingRights.whiteQueenside).toBe(false);
  });

  it('applies white queenside castling and updates board positions', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });
    placePiece(board, 7, 0, { type: PieceType.Rook, color: Color.White });
    placePiece(board, 0, 4, { type: PieceType.King, color: Color.Black });

    const ctx = createGameContext({
      castlingRights: {
        whiteKingside: false,
        whiteQueenside: true,
        blackKingside: false,
        blackQueenside: false,
      },
    });

    const move: Move = {
      from: { row: 7, col: 4 },
      to: { row: 7, col: 2 },
      castling: 'queenside',
    };

    const { board: newBoard, gameContext: newCtx } = applyMove(board, move, ctx);

    // King should be on c1 (row 7, col 2)
    expect(newBoard[7][2]).toEqual({ type: PieceType.King, color: Color.White });
    // Rook should be on d1 (row 7, col 3)
    expect(newBoard[7][3]).toEqual({ type: PieceType.Rook, color: Color.White });
    expect(newBoard[7][4]).toBeNull();
    expect(newBoard[7][0]).toBeNull();
    expect(newCtx.castlingRights.whiteKingside).toBe(false);
    expect(newCtx.castlingRights.whiteQueenside).toBe(false);
  });

  it('applies black kingside castling and updates board positions', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 4, { type: PieceType.King, color: Color.Black });
    placePiece(board, 0, 7, { type: PieceType.Rook, color: Color.Black });
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });

    const ctx = createGameContext({
      currentTurn: Color.Black,
      castlingRights: {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: true,
        blackQueenside: false,
      },
    });

    const move: Move = {
      from: { row: 0, col: 4 },
      to: { row: 0, col: 6 },
      castling: 'kingside',
    };

    const { board: newBoard, gameContext: newCtx } = applyMove(board, move, ctx);

    expect(newBoard[0][6]).toEqual({ type: PieceType.King, color: Color.Black });
    expect(newBoard[0][5]).toEqual({ type: PieceType.Rook, color: Color.Black });
    expect(newBoard[0][4]).toBeNull();
    expect(newBoard[0][7]).toBeNull();
    expect(newCtx.castlingRights.blackKingside).toBe(false);
    expect(newCtx.castlingRights.blackQueenside).toBe(false);
  });

  it('applies black queenside castling and updates board positions', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 4, { type: PieceType.King, color: Color.Black });
    placePiece(board, 0, 0, { type: PieceType.Rook, color: Color.Black });
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });

    const ctx = createGameContext({
      currentTurn: Color.Black,
      castlingRights: {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: true,
      },
    });

    const move: Move = {
      from: { row: 0, col: 4 },
      to: { row: 0, col: 2 },
      castling: 'queenside',
    };

    const { board: newBoard, gameContext: newCtx } = applyMove(board, move, ctx);

    expect(newBoard[0][2]).toEqual({ type: PieceType.King, color: Color.Black });
    expect(newBoard[0][3]).toEqual({ type: PieceType.Rook, color: Color.Black });
    expect(newBoard[0][4]).toBeNull();
    expect(newBoard[0][0]).toBeNull();
    expect(newCtx.castlingRights.blackKingside).toBe(false);
    expect(newCtx.castlingRights.blackQueenside).toBe(false);
  });
});

// ─── PAWN PROMOTION TESTS ─────────────────────────────────────────────────────

describe('applyPromotion', () => {
  it('promotes white pawn on row 0 to queen', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 4, { type: PieceType.Pawn, color: Color.White });

    const newBoard = applyPromotion(board, { row: 0, col: 4 });

    expect(newBoard[0][4]).toEqual({ type: PieceType.Queen, color: Color.White });
  });

  it('promotes black pawn on row 7 to queen', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: PieceType.Pawn, color: Color.Black });

    const newBoard = applyPromotion(board, { row: 7, col: 4 });

    expect(newBoard[7][4]).toEqual({ type: PieceType.Queen, color: Color.Black });
  });

  it('does not modify board when no pawn is at position', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 4, { type: PieceType.Rook, color: Color.White });

    const newBoard = applyPromotion(board, { row: 0, col: 4 });

    // Rook should remain unchanged
    expect(newBoard[0][4]).toEqual({ type: PieceType.Rook, color: Color.White });
  });
});

describe('Pawn promotion via applyMove', () => {
  it('auto-promotes white pawn when it reaches row 0', () => {
    const board = createEmptyBoard();
    // White pawn on row 1, about to advance to row 0
    placePiece(board, 1, 4, { type: PieceType.Pawn, color: Color.White });
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });
    placePiece(board, 0, 0, { type: PieceType.King, color: Color.Black });

    const ctx = createGameContext({ currentTurn: Color.White });

    const move: Move = {
      from: { row: 1, col: 4 },
      to: { row: 0, col: 4 },
      promotion: PieceType.Queen,
    };

    const { board: newBoard, gameContext: newCtx } = applyMove(board, move, ctx);

    expect(newBoard[0][4]).toEqual({ type: PieceType.Queen, color: Color.White });
    expect(newBoard[1][4]).toBeNull();
    // Turn should pass to black
    expect(newCtx.currentTurn).toBe(Color.Black);
  });

  it('auto-promotes black pawn when it reaches row 7', () => {
    const board = createEmptyBoard();
    // Black pawn on row 6, about to advance to row 7
    placePiece(board, 6, 3, { type: PieceType.Pawn, color: Color.Black });
    placePiece(board, 0, 4, { type: PieceType.King, color: Color.Black });
    placePiece(board, 7, 0, { type: PieceType.King, color: Color.White });

    const ctx = createGameContext({ currentTurn: Color.Black });

    const move: Move = {
      from: { row: 6, col: 3 },
      to: { row: 7, col: 3 },
      promotion: PieceType.Queen,
    };

    const { board: newBoard, gameContext: newCtx } = applyMove(board, move, ctx);

    expect(newBoard[7][3]).toEqual({ type: PieceType.Queen, color: Color.Black });
    expect(newBoard[6][3]).toBeNull();
    // Turn should pass to white
    expect(newCtx.currentTurn).toBe(Color.White);
  });

  it('white pawn promotion via capture to row 0 auto-queens', () => {
    const board = createEmptyBoard();
    placePiece(board, 1, 4, { type: PieceType.Pawn, color: Color.White });
    // Black piece to capture
    placePiece(board, 0, 5, { type: PieceType.Rook, color: Color.Black });
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });
    placePiece(board, 0, 0, { type: PieceType.King, color: Color.Black });

    const ctx = createGameContext({ currentTurn: Color.White });

    const move: Move = {
      from: { row: 1, col: 4 },
      to: { row: 0, col: 5 },
      promotion: PieceType.Queen,
      captured: { type: PieceType.Rook, color: Color.Black },
    };

    const { board: newBoard } = applyMove(board, move, ctx);

    expect(newBoard[0][5]).toEqual({ type: PieceType.Queen, color: Color.White });
    expect(newBoard[1][4]).toBeNull();
  });
});

// ─── INTEGRATION: getLegalMoves includes special moves ────────────────────────

describe('getLegalMoves integration with special moves', () => {
  it('includes en passant in legal moves for white pawn', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });
    placePiece(board, 0, 4, { type: PieceType.King, color: Color.Black });
    placePiece(board, 3, 4, { type: PieceType.Pawn, color: Color.White });
    placePiece(board, 3, 5, { type: PieceType.Pawn, color: Color.Black });

    const ctx = createGameContext({
      currentTurn: Color.White,
      enPassantTarget: { row: 2, col: 5 },
    });

    const legalMoves = getLegalMoves(board, { row: 3, col: 4 }, ctx);
    const epMoves = legalMoves.filter(m => m.enPassant === true);
    expect(epMoves.length).toBeGreaterThanOrEqual(1);
    expect(epMoves[0].to).toEqual({ row: 2, col: 5 });
  });

  it('includes castling in legal moves for white king', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: PieceType.King, color: Color.White });
    placePiece(board, 7, 7, { type: PieceType.Rook, color: Color.White });
    placePiece(board, 0, 4, { type: PieceType.King, color: Color.Black });

    const ctx = createGameContext({
      currentTurn: Color.White,
      castlingRights: {
        whiteKingside: true,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      },
    });

    const legalMoves = getLegalMoves(board, { row: 7, col: 4 }, ctx);
    const castlingMoves = legalMoves.filter(m => m.castling === 'kingside');
    expect(castlingMoves.length).toBe(1);
    expect(castlingMoves[0].to).toEqual({ row: 7, col: 6 });
  });
});

// ─── CLONEBOARD ───────────────────────────────────────────────────────────────

describe('cloneBoard', () => {
  it('creates a deep copy that does not share references', () => {
    const board = createInitialBoard();
    const cloned = cloneBoard(board);

    // Mutate original
    (board[0][0] as Piece).type = PieceType.Queen;

    // Clone should be unaffected
    expect(cloned[0][0]?.type).toBe(PieceType.Rook);
  });

  it('cloned board has same piece layout as original', () => {
    const board = createInitialBoard();
    const cloned = cloneBoard(board);

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        expect(cloned[r][c]).toEqual(board[r][c]);
      }
    }
  });
});

// ─── INITIAL BOARD STATE ──────────────────────────────────────────────────────

describe('createInitialBoard', () => {
  it('places black pieces on rows 0-1', () => {
    const board = createInitialBoard();

    // Row 0: black back rank
    expect(board[0][0]).toEqual({ type: PieceType.Rook, color: Color.Black });
    expect(board[0][1]).toEqual({ type: PieceType.Knight, color: Color.Black });
    expect(board[0][2]).toEqual({ type: PieceType.Bishop, color: Color.Black });
    expect(board[0][3]).toEqual({ type: PieceType.Queen, color: Color.Black });
    expect(board[0][4]).toEqual({ type: PieceType.King, color: Color.Black });
    expect(board[0][5]).toEqual({ type: PieceType.Bishop, color: Color.Black });
    expect(board[0][6]).toEqual({ type: PieceType.Knight, color: Color.Black });
    expect(board[0][7]).toEqual({ type: PieceType.Rook, color: Color.Black });

    // Row 1: black pawns
    for (let col = 0; col < 8; col++) {
      expect(board[1][col]).toEqual({ type: PieceType.Pawn, color: Color.Black });
    }
  });

  it('places white pieces on rows 6-7', () => {
    const board = createInitialBoard();

    // Row 6: white pawns
    for (let col = 0; col < 8; col++) {
      expect(board[6][col]).toEqual({ type: PieceType.Pawn, color: Color.White });
    }

    // Row 7: white back rank
    expect(board[7][0]).toEqual({ type: PieceType.Rook, color: Color.White });
    expect(board[7][1]).toEqual({ type: PieceType.Knight, color: Color.White });
    expect(board[7][2]).toEqual({ type: PieceType.Bishop, color: Color.White });
    expect(board[7][3]).toEqual({ type: PieceType.Queen, color: Color.White });
    expect(board[7][4]).toEqual({ type: PieceType.King, color: Color.White });
    expect(board[7][5]).toEqual({ type: PieceType.Bishop, color: Color.White });
    expect(board[7][6]).toEqual({ type: PieceType.Knight, color: Color.White });
    expect(board[7][7]).toEqual({ type: PieceType.Rook, color: Color.White });
  });

  it('leaves rows 2-5 empty', () => {
    const board = createInitialBoard();
    for (let row = 2; row <= 5; row++) {
      for (let col = 0; col < 8; col++) {
        expect(board[row][col]).toBeNull();
      }
    }
  });

  it('contains exactly 32 pieces', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if (board[row][col] !== null) count++;
      }
    }
    expect(count).toBe(32);
  });
});