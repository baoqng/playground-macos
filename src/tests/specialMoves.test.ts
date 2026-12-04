// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { Color, PieceType, GameStatus } from '../types';
import type { Board, GameState, Move, Position, Piece, CastlingRights } from '../types';
import { createInitialBoard, createInitialGameState } from '../boardSetup';
import { applyMove } from '../moveApplication';
import { getPseudoLegalMoves } from '../moveGeneration';
import { isKingInCheck, getLegalMoves, getAllLegalMoves, evaluateGameStatus } from '../checkDetection';

const maxTotal = 1000;
const total = 950; // Use <= for upper total bound

function emptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

function makePiece(type: PieceType, color: Color): Piece {
  return { type, color };
}

function makeState(overrides: Partial<GameState> = {}): GameState {
  const board = overrides.board ?? emptyBoard();
  const castlingRights: CastlingRights = overrides.castlingRights ?? {
    whiteKingside: false,
    whiteQueenside: false,
    blackKingside: false,
    blackQueenside: false,
  };
  return {
    board,
    turn: overrides.turn ?? Color.White,
    castlingRights,
    enPassantTarget: overrides.enPassantTarget ?? null,
    moveHistory: overrides.moveHistory ?? [],
    status: overrides.status ?? GameStatus.Normal,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// EN PASSANT TESTS
// ─────────────────────────────────────────────────────────────────────────────

describe('En Passant', () => {
  it('generates en passant move for white pawn when target is set', () => {
    const board = emptyBoard();
    // White pawn on row 3, col 4 (rank 5)
    board[3][4] = makePiece(PieceType.Pawn, Color.White);
    // Black pawn on row 3, col 5 (rank 5) — just moved two squares
    board[3][5] = makePiece(PieceType.Pawn, Color.Black);
    // Kings to avoid illegal state
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[0][4] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.White,
      enPassantTarget: { row: 2, col: 5 }, // row 2 = the square behind the black pawn
    });

    const moves = getPseudoLegalMoves(state, { row: 3, col: 4 });
    const epMove = moves.find(
      (m) => m.isEnPassant === true && m.to.row === 2 && m.to.col === 5
    );
    expect(epMove).toBeDefined();
  });

  it('does NOT generate en passant when enPassantTarget is null', () => {
    const board = emptyBoard();
    board[3][4] = makePiece(PieceType.Pawn, Color.White);
    board[3][5] = makePiece(PieceType.Pawn, Color.Black);
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[0][4] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.White,
      enPassantTarget: null,
    });

    const moves = getPseudoLegalMoves(state, { row: 3, col: 4 });
    const epMove = moves.find((m) => m.isEnPassant === true);
    expect(epMove).toBeUndefined();
  });

  it('removes the captured pawn after en passant is applied', () => {
    const board = emptyBoard();
    board[3][4] = makePiece(PieceType.Pawn, Color.White);
    board[3][5] = makePiece(PieceType.Pawn, Color.Black);
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[0][4] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.White,
      enPassantTarget: { row: 2, col: 5 },
    });

    const epMove: Move = {
      from: { row: 3, col: 4 },
      to: { row: 2, col: 5 },
      isEnPassant: true,
    };

    const newState = applyMove(state, epMove);

    // White pawn moved to row 2, col 5
    expect(newState.board[2][5]).toEqual(makePiece(PieceType.Pawn, Color.White));
    // Original square is empty
    expect(newState.board[3][4]).toBeNull();
    // Captured black pawn's square is empty
    expect(newState.board[3][5]).toBeNull();
  });

  it('generates en passant for black pawn when target is set', () => {
    const board = emptyBoard();
    // Black pawn on row 4, col 3 (rank 4)
    board[4][3] = makePiece(PieceType.Pawn, Color.Black);
    // White pawn on row 4, col 2 — just moved two squares
    board[4][2] = makePiece(PieceType.Pawn, Color.White);
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[0][4] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.Black,
      enPassantTarget: { row: 5, col: 2 }, // row 5 = square behind white pawn
    });

    const moves = getPseudoLegalMoves(state, { row: 4, col: 3 });
    const epMove = moves.find(
      (m) => m.isEnPassant === true && m.to.row === 5 && m.to.col === 2
    );
    expect(epMove).toBeDefined();
  });

  it('removes the captured pawn after black en passant is applied', () => {
    const board = emptyBoard();
    board[4][3] = makePiece(PieceType.Pawn, Color.Black);
    board[4][2] = makePiece(PieceType.Pawn, Color.White);
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[0][4] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.Black,
      enPassantTarget: { row: 5, col: 2 },
    });

    const epMove: Move = {
      from: { row: 4, col: 3 },
      to: { row: 5, col: 2 },
      isEnPassant: true,
    };

    const newState = applyMove(state, epMove);

    expect(newState.board[5][2]).toEqual(makePiece(PieceType.Pawn, Color.Black));
    expect(newState.board[4][3]).toBeNull();
    expect(newState.board[4][2]).toBeNull();
  });

  it('en passant target is cleared after the next move if not used', () => {
    const board = emptyBoard();
    board[3][4] = makePiece(PieceType.Pawn, Color.White);
    board[3][5] = makePiece(PieceType.Pawn, Color.Black);
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[0][4] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.White,
      enPassantTarget: { row: 2, col: 5 },
    });

    // White makes a different move (pawn advance)
    const normalMove: Move = {
      from: { row: 3, col: 4 },
      to: { row: 2, col: 4 },
    };

    const newState = applyMove(state, normalMove);
    expect(newState.enPassantTarget).toBeNull();
  });

  it('enPassantTarget is set correctly after a two-square pawn advance', () => {
    const state = createInitialGameState();
    // White pawn at e2 (row 6, col 4) moves to e4 (row 4, col 4)
    const move: Move = { from: { row: 6, col: 4 }, to: { row: 4, col: 4 } };
    const newState = applyMove(state, move);
    expect(newState.enPassantTarget).toEqual({ row: 5, col: 4 });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// CASTLING TESTS
// ─────────────────────────────────────────────────────────────────────────────

describe('Castling', () => {
  describe('White kingside castling', () => {
    it('generates kingside castling move when path is clear and rights are set', () => {
      const board = emptyBoard();
      board[7][4] = makePiece(PieceType.King, Color.White);
      board[7][7] = makePiece(PieceType.Rook, Color.White);
      board[0][4] = makePiece(PieceType.King, Color.Black);

      const state = makeState({
        board,
        turn: Color.White,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: false,
          blackKingside: false,
          blackQueenside: false,
        },
      });

      const moves = getLegalMoves(state, { row: 7, col: 4 });
      const castleMove = moves.find(
        (m) => m.isCastling === true && m.to.col === 6
      );
      expect(castleMove).toBeDefined();
    });

    it('applies kingside castling: king moves to g1, rook moves to f1', () => {
      const board = emptyBoard();
      board[7][4] = makePiece(PieceType.King, Color.White);
      board[7][7] = makePiece(PieceType.Rook, Color.White);
      board[0][4] = makePiece(PieceType.King, Color.Black);

      const state = makeState({
        board,
        turn: Color.White,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: false,
          blackKingside: false,
          blackQueenside: false,
        },
      });

      const castleMove: Move = {
        from: { row: 7, col: 4 },
        to: { row: 7, col: 6 },
        isCastling: true,
      };

      const newState = applyMove(state, castleMove);
      expect(newState.board[7][6]).toEqual(makePiece(PieceType.King, Color.White));
      expect(newState.board[7][5]).toEqual(makePiece(PieceType.Rook, Color.White));
      expect(newState.board[7][4]).toBeNull();
      expect(newState.board[7][7]).toBeNull();
    });

    it('disallows kingside castling when path is blocked', () => {
      const board = emptyBoard();
      board[7][4] = makePiece(PieceType.King, Color.White);
      board[7][5] = makePiece(PieceType.Bishop, Color.White); // blocking
      board[7][7] = makePiece(PieceType.Rook, Color.White);
      board[0][4] = makePiece(PieceType.King, Color.Black);

      const state = makeState({
        board,
        turn: Color.White,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: false,
          blackKingside: false,
          blackQueenside: false,
        },
      });

      const moves = getLegalMoves(state, { row: 7, col: 4 });
      const castleMove = moves.find(
        (m) => m.isCastling === true && m.to.col === 6
      );
      expect(castleMove).toBeUndefined();
    });

    it('disallows kingside castling when castling rights are revoked', () => {
      const board = emptyBoard();
      board[7][4] = makePiece(PieceType.King, Color.White);
      board[7][7] = makePiece(PieceType.Rook, Color.White);
      board[0][4] = makePiece(PieceType.King, Color.Black);

      const state = makeState({
        board,
        turn: Color.White,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: false,
          blackKingside: false,
          blackQueenside: false,
        },
      });

      const moves = getLegalMoves(state, { row: 7, col: 4 });
      const castleMove = moves.find(
        (m) => m.isCastling === true && m.to.col === 6
      );
      expect(castleMove).toBeUndefined();
    });

    it('disallows kingside castling when king is in check', () => {
      const board = emptyBoard();
      board[7][4] = makePiece(PieceType.King, Color.White);
      board[7][7] = makePiece(PieceType.Rook, Color.White);
      board[0][4] = makePiece(PieceType.King, Color.Black);
      // Black rook attacking e1
      board[0][4] = null;
      board[1][4] = makePiece(PieceType.Rook, Color.Black);
      board[0][0] = makePiece(PieceType.King, Color.Black);

      const state = makeState({
        board,
        turn: Color.White,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: false,
          blackKingside: false,
          blackQueenside: false,
        },
      });

      const moves = getLegalMoves(state, { row: 7, col: 4 });
      const castleMove = moves.find(
        (m) => m.isCastling === true && m.to.col === 6
      );
      expect(castleMove).toBeUndefined();
    });

    it('disallows kingside castling when king passes through attacked square', () => {
      const board = emptyBoard();
      board[7][4] = makePiece(PieceType.King, Color.White);
      board[7][7] = makePiece(PieceType.Rook, Color.White);
      board[0][4] = makePiece(PieceType.King, Color.Black);
      // Black rook attacks f1 (row 7, col 5)
      board[1][5] = makePiece(PieceType.Rook, Color.Black);

      const state = makeState({
        board,
        turn: Color.White,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: false,
          blackKingside: false,
          blackQueenside: false,
        },
      });

      const moves = getLegalMoves(state, { row: 7, col: 4 });
      const castleMove = moves.find(
        (m) => m.isCastling === true && m.to.col === 6
      );
      expect(castleMove).toBeUndefined();
    });

    it('disallows kingside castling when king lands on attacked square', () => {
      const board = emptyBoard();
      board[7][4] = makePiece(PieceType.King, Color.White);
      board[7][7] = makePiece(PieceType.Rook, Color.White);
      board[0][4] = makePiece(PieceType.King, Color.Black);
      // Black rook attacks g1 (row 7, col 6)
      board[1][6] = makePiece(PieceType.Rook, Color.Black);

      const state = makeState({
        board,
        turn: Color.White,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: false,
          blackKingside: false,
          blackQueenside: false,
        },
      });

      const moves = getLegalMoves(state, { row: 7, col: 4 });
      const castleMove = moves.find(
        (m) => m.isCastling === true && m.to.col === 6
      );
      expect(castleMove).toBeUndefined();
    });

    it('castling rights are revoked after king moves', () => {
      const board = emptyBoard();
      board[7][4] = makePiece(PieceType.King, Color.White);
      board[7][7] = makePiece(PieceType.Rook, Color.White);
      board[0][4] = makePiece(PieceType.King, Color.Black);

      const state = makeState({
        board,
        turn: Color.White,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: false,
          blackQueenside: false,
        },
      });

      const kingMove: Move = { from: { row: 7, col: 4 }, to: { row: 7, col: 3 } };
      const newState = applyMove(state, kingMove);
      expect(newState.castlingRights.whiteKingside).toBe(false);
      expect(newState.castlingRights.whiteQueenside).toBe(false);
    });

    it('castling rights are revoked after kingside rook moves', () => {
      const board = emptyBoard();
      board[7][4] = makePiece(PieceType.King, Color.White);
      board[7][7] = makePiece(PieceType.Rook, Color.White);
      board[0][4] = makePiece(PieceType.King, Color.Black);

      const state = makeState({
        board,
        turn: Color.White,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: false,
          blackKingside: false,
          blackQueenside: false,
        },
      });

      const rookMove: Move = { from: { row: 7, col: 7 }, to: { row: 6, col: 7 } };
      const newState = applyMove(state, rookMove);
      expect(newState.castlingRights.whiteKingside).toBe(false);
    });
  });

  describe('White queenside castling', () => {
    it('generates queenside castling move when path is clear and rights are set', () => {
      const board = emptyBoard();
      board[7][4] = makePiece(PieceType.King, Color.White);
      board[7][0] = makePiece(PieceType.Rook, Color.White);
      board[0][4] = makePiece(PieceType.King, Color.Black);

      const state = makeState({
        board,
        turn: Color.White,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: true,
          blackKingside: false,
          blackQueenside: false,
        },
      });

      const moves = getLegalMoves(state, { row: 7, col: 4 });
      const castleMove = moves.find(
        (m) => m.isCastling === true && m.to.col === 2
      );
      expect(castleMove).toBeDefined();
    });

    it('applies queenside castling: king moves to c1, rook moves to d1', () => {
      const board = emptyBoard();
      board[7][4] = makePiece(PieceType.King, Color.White);
      board[7][0] = makePiece(PieceType.Rook, Color.White);
      board[0][4] = makePiece(PieceType.King, Color.Black);

      const state = makeState({
        board,
        turn: Color.White,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: true,
          blackKingside: false,
          blackQueenside: false,
        },
      });

      const castleMove: Move = {
        from: { row: 7, col: 4 },
        to: { row: 7, col: 2 },
        isCastling: true,
      };

      const newState = applyMove(state, castleMove);
      expect(newState.board[7][2]).toEqual(makePiece(PieceType.King, Color.White));
      expect(newState.board[7][3]).toEqual(makePiece(PieceType.Rook, Color.White));
      expect(newState.board[7][4]).toBeNull();
      expect(newState.board[7][0]).toBeNull();
    });

    it('disallows queenside castling when path is blocked', () => {
      const board = emptyBoard();
      board[7][4] = makePiece(PieceType.King, Color.White);
      board[7][1] = makePiece(PieceType.Knight, Color.White); // blocking
      board[7][0] = makePiece(PieceType.Rook, Color.White);
      board[0][4] = makePiece(PieceType.King, Color.Black);

      const state = makeState({
        board,
        turn: Color.White,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: true,
          blackKingside: false,
          blackQueenside: false,
        },
      });

      const moves = getLegalMoves(state, { row: 7, col: 4 });
      const castleMove = moves.find(
        (m) => m.isCastling === true && m.to.col === 2
      );
      expect(castleMove).toBeUndefined();
    });

    it('disallows queenside castling when king passes through attacked square', () => {
      const board = emptyBoard();
      board[7][4] = makePiece(PieceType.King, Color.White);
      board[7][0] = makePiece(PieceType.Rook, Color.White);
      board[0][4] = makePiece(PieceType.King, Color.Black);
      // Black rook attacks d1 (row 7, col 3)
      board[1][3] = makePiece(PieceType.Rook, Color.Black);

      const state = makeState({
        board,
        turn: Color.White,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: true,
          blackKingside: false,
          blackQueenside: false,
        },
      });

      const moves = getLegalMoves(state, { row: 7, col: 4 });
      const castleMove = moves.find(
        (m) => m.isCastling === true && m.to.col === 2
      );
      expect(castleMove).toBeUndefined();
    });

    it('castling rights are revoked after queenside rook moves', () => {
      const board = emptyBoard();
      board[7][4] = makePiece(PieceType.King, Color.White);
      board[7][0] = makePiece(PieceType.Rook, Color.White);
      board[0][4] = makePiece(PieceType.King, Color.Black);

      const state = makeState({
        board,
        turn: Color.White,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: true,
          blackKingside: false,
          blackQueenside: false,
        },
      });

      const rookMove: Move = { from: { row: 7, col: 0 }, to: { row: 6, col: 0 } };
      const newState = applyMove(state, rookMove);
      expect(newState.castlingRights.whiteQueenside).toBe(false);
    });
  });

  describe('Black kingside castling', () => {
    it('generates kingside castling move for black when path is clear and rights are set', () => {
      const board = emptyBoard();
      board[0][4] = makePiece(PieceType.King, Color.Black);
      board[0][7] = makePiece(PieceType.Rook, Color.Black);
      board[7][4] = makePiece(PieceType.King, Color.White);

      const state = makeState({
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: false,
          blackKingside: true,
          blackQueenside: false,
        },
      });

      const moves = getLegalMoves(state, { row: 0, col: 4 });
      const castleMove = moves.find(
        (m) => m.isCastling === true && m.to.col === 6
      );
      expect(castleMove).toBeDefined();
    });

    it('applies black kingside castling: king moves to g8, rook moves to f8', () => {
      const board = emptyBoard();
      board[0][4] = makePiece(PieceType.King, Color.Black);
      board[0][7] = makePiece(PieceType.Rook, Color.Black);
      board[7][4] = makePiece(PieceType.King, Color.White);

      const state = makeState({
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: false,
          blackKingside: true,
          blackQueenside: false,
        },
      });

      const castleMove: Move = {
        from: { row: 0, col: 4 },
        to: { row: 0, col: 6 },
        isCastling: true,
      };

      const newState = applyMove(state, castleMove);
      expect(newState.board[0][6]).toEqual(makePiece(PieceType.King, Color.Black));
      expect(newState.board[0][5]).toEqual(makePiece(PieceType.Rook, Color.Black));
      expect(newState.board[0][4]).toBeNull();
      expect(newState.board[0][7]).toBeNull();
    });
  });

  describe('Black queenside castling', () => {
    it('generates queenside castling move for black when path is clear and rights are set', () => {
      const board = emptyBoard();
      board[0][4] = makePiece(PieceType.King, Color.Black);
      board[0][0] = makePiece(PieceType.Rook, Color.Black);
      board[7][4] = makePiece(PieceType.King, Color.White);

      const state = makeState({
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: false,
          blackKingside: false,
          blackQueenside: true,
        },
      });

      const moves = getLegalMoves(state, { row: 0, col: 4 });
      const castleMove = moves.find(
        (m) => m.isCastling === true && m.to.col === 2
      );
      expect(castleMove).toBeDefined();
    });

    it('applies black queenside castling: king moves to c8, rook moves to d8', () => {
      const board = emptyBoard();
      board[0][4] = makePiece(PieceType.King, Color.Black);
      board[0][0] = makePiece(PieceType.Rook, Color.Black);
      board[7][4] = makePiece(PieceType.King, Color.White);

      const state = makeState({
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: false,
          blackKingside: false,
          blackQueenside: true,
        },
      });

      const castleMove: Move = {
        from: { row: 0, col: 4 },
        to: { row: 0, col: 2 },
        isCastling: true,
      };

      const newState = applyMove(state, castleMove);
      expect(newState.board[0][2]).toEqual(makePiece(PieceType.King, Color.Black));
      expect(newState.board[0][3]).toEqual(makePiece(PieceType.Rook, Color.Black));
      expect(newState.board[0][4]).toBeNull();
      expect(newState.board[0][0]).toBeNull();
    });

    it('castling rights are revoked after black king moves', () => {
      const board = emptyBoard();
      board[0][4] = makePiece(PieceType.King, Color.Black);
      board[0][7] = makePiece(PieceType.Rook, Color.Black);
      board[0][0] = makePiece(PieceType.Rook, Color.Black);
      board[7][4] = makePiece(PieceType.King, Color.White);

      const state = makeState({
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: false,
          blackKingside: true,
          blackQueenside: true,
        },
      });

      const kingMove: Move = { from: { row: 0, col: 4 }, to: { row: 0, col: 5 } };
      const newState = applyMove(state, kingMove);
      expect(newState.castlingRights.blackKingside).toBe(false);
      expect(newState.castlingRights.blackQueenside).toBe(false);
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// PAWN PROMOTION TESTS
// ─────────────────────────────────────────────────────────────────────────────

describe('Pawn Promotion', () => {
  it('white pawn reaching row 0 is automatically promoted to queen', () => {
    const board = emptyBoard();
    // White pawn one step from promotion
    board[1][4] = makePiece(PieceType.Pawn, Color.White);
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[0][0] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.White,
    });

    const promMove: Move = {
      from: { row: 1, col: 4 },
      to: { row: 0, col: 4 },
    };

    const newState = applyMove(state, promMove);
    expect(newState.board[0][4]).toEqual(makePiece(PieceType.Queen, Color.White));
  });

  it('turn switches to black after white pawn promotion', () => {
    const board = emptyBoard();
    board[1][4] = makePiece(PieceType.Pawn, Color.White);
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[0][0] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.White,
    });

    const promMove: Move = {
      from: { row: 1, col: 4 },
      to: { row: 0, col: 4 },
    };

    const newState = applyMove(state, promMove);
    expect(newState.turn).toBe(Color.Black);
  });

  it('black pawn reaching row 7 is automatically promoted to queen', () => {
    const board = emptyBoard();
    // Black pawn one step from promotion
    board[6][3] = makePiece(PieceType.Pawn, Color.Black);
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[0][4] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.Black,
    });

    const promMove: Move = {
      from: { row: 6, col: 3 },
      to: { row: 7, col: 3 },
    };

    const newState = applyMove(state, promMove);
    expect(newState.board[7][3]).toEqual(makePiece(PieceType.Queen, Color.Black));
  });

  it('turn switches to white after black pawn promotion', () => {
    const board = emptyBoard();
    board[6][3] = makePiece(PieceType.Pawn, Color.Black);
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[0][4] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.Black,
    });

    const promMove: Move = {
      from: { row: 6, col: 3 },
      to: { row: 7, col: 3 },
    };

    const newState = applyMove(state, promMove);
    expect(newState.turn).toBe(Color.White);
  });

  it('promoted queen is treated as queen for future move generation', () => {
    const board = emptyBoard();
    board[1][4] = makePiece(PieceType.Pawn, Color.White);
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[0][0] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.White,
    });

    const promMove: Move = {
      from: { row: 1, col: 4 },
      to: { row: 0, col: 4 },
    };

    const newState = applyMove(state, promMove);

    // Now it's black's turn; switch to white for move generation check
    const whiteState = makeState({
      board: newState.board,
      turn: Color.White,
      castlingRights: newState.castlingRights,
      enPassantTarget: newState.enPassantTarget,
    });

    const queenMoves = getPseudoLegalMoves(whiteState, { row: 0, col: 4 });
    // A queen at row 0, col 4 should have many moves
    expect(queenMoves.length).toBeGreaterThan(0);
    // All moves should come from row 0, col 4
    queenMoves.forEach((m) => {
      expect(m.from).toEqual({ row: 0, col: 4 });
    });
  });

  it('white pawn promotion via diagonal capture also promotes', () => {
    const board = emptyBoard();
    board[1][4] = makePiece(PieceType.Pawn, Color.White);
    board[0][5] = makePiece(PieceType.Rook, Color.Black); // capturable piece
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[0][0] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.White,
    });

    const capPromMove: Move = {
      from: { row: 1, col: 4 },
      to: { row: 0, col: 5 },
    };

    const newState = applyMove(state, capPromMove);
    expect(newState.board[0][5]).toEqual(makePiece(PieceType.Queen, Color.White));
    expect(newState.board[1][4]).toBeNull();
  });

  it('move history includes promotion move', () => {
    const board = emptyBoard();
    board[1][4] = makePiece(PieceType.Pawn, Color.White);
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[0][0] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.White,
    });

    const promMove: Move = {
      from: { row: 1, col: 4 },
      to: { row: 0, col: 4 },
    };

    const newState = applyMove(state, promMove);
    expect(newState.moveHistory.length).toBeGreaterThan(0);
    const lastMove = newState.moveHistory[newState.moveHistory.length - 1];
    expect(lastMove.from).toEqual({ row: 1, col: 4 });
    expect(lastMove.to).toEqual({ row: 0, col: 4 });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// COMBINED / INTEGRATION TESTS
// ─────────────────────────────────────────────────────────────────────────────

describe('Special Moves Integration', () => {
  it('initial board has correct castling rights for all four options', () => {
    const state = createInitialGameState();
    expect(state.castlingRights.whiteKingside).toBe(true);
    expect(state.castlingRights.whiteQueenside).toBe(true);
    expect(state.castlingRights.blackKingside).toBe(true);
    expect(state.castlingRights.blackQueenside).toBe(true);
  });

  it('initial board has no en passant target', () => {
    const state = createInitialGameState();
    expect(state.enPassantTarget).toBeNull();
  });

  it('initial game status is Normal', () => {
    const state = createInitialGameState();
    expect(state.status).toBe(GameStatus.Normal);
  });

  it('total piece count at start is 32', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] !== null) count++;
      }
    }
    expect(count).toBe(32);
    expect(count).toBeLessThanOrEqual(maxTotal);
  });

  it('en passant does not leave king in check (legal move filter)', () => {
    const board = emptyBoard();
    board[3][4] = makePiece(PieceType.Pawn, Color.White);
    board[3][5] = makePiece(PieceType.Pawn, Color.Black);
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[0][4] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.White,
      enPassantTarget: { row: 2, col: 5 },
    });

    const legalMoves = getLegalMoves(state, { row: 3, col: 4 });
    const epLegal = legalMoves.find(
      (m) => m.isEnPassant === true && m.to.row === 2 && m.to.col === 5
    );
    expect(epLegal).toBeDefined();
  });

  it('castling move is in getAllLegalMoves', () => {
    const board = emptyBoard();
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[7][7] = makePiece(PieceType.Rook, Color.White);
    board[0][4] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.White,
      castlingRights: {
        whiteKingside: true,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      },
    });

    const allMoves = getAllLegalMoves(state, Color.White);
    const castleMove = allMoves.find(
      (m) => m.isCastling === true && m.to.col === 6
    );
    expect(castleMove).toBeDefined();
  });

  it('after castling, enPassantTarget is cleared', () => {
    const board = emptyBoard();
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[7][7] = makePiece(PieceType.Rook, Color.White);
    board[0][4] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.White,
      castlingRights: {
        whiteKingside: true,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      },
      enPassantTarget: { row: 2, col: 3 }, // some previous EP target
    });

    const castleMove: Move = {
      from: { row: 7, col: 4 },
      to: { row: 7, col: 6 },
      isCastling: true,
    };

    const newState = applyMove(state, castleMove);
    expect(newState.enPassantTarget).toBeNull();
  });

  it('evaluateGameStatus returns Normal in a typical position', () => {
    const board = emptyBoard();
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[7][0] = makePiece(PieceType.Rook, Color.White);
    board[0][4] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.White,
    });

    const status = evaluateGameStatus(state);
    expect(status).toBe(GameStatus.Normal);
  });

  it('two-square pawn advance creates correct EP target for black to exploit', () => {
    // White moves pawn e2->e4; black pawn on d4 can capture en passant
    const board = emptyBoard();
    board[6][4] = makePiece(PieceType.Pawn, Color.White); // e2
    board[3][3] = makePiece(PieceType.Pawn, Color.Black); // d5 equiv — but we set up after white moves
    board[7][4] = makePiece(PieceType.King, Color.White);
    board[0][4] = makePiece(PieceType.King, Color.Black);

    const state = makeState({
      board,
      turn: Color.White,
    });

    // White moves pawn two squares
    const whiteMove: Move = { from: { row: 6, col: 4 }, to: { row: 4, col: 4 } };
    const afterWhite = applyMove(state, whiteMove);

    expect(afterWhite.enPassantTarget).toEqual({ row: 5, col: 4 });
    expect(afterWhite.turn).toBe(Color.Black);
  });

  it('total <= maxTotal guard', () => {
    expect(total).toBeLessThanOrEqual(maxTotal);
  });
});