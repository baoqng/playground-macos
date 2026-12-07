// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { GameState, Move, Piece, Color, CastlingRights } from '../types';
import { applyMove } from '../game/applyMove';

// Helper to create an empty 8x8 board
function emptyBoard(): (Piece | null)[][] {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

// Helper to create a default GameState
function makeState(overrides: Partial<GameState> = {}): GameState {
  const defaultCastlingRights: CastlingRights = {
    whiteKingside: true,
    whiteQueenside: true,
    blackKingside: true,
    blackQueenside: true,
  };
  return {
    board: emptyBoard(),
    currentTurn: 'white',
    castlingRights: defaultCastlingRights,
    enPassantTarget: null,
    status: 'playing',
    ...overrides,
  };
}

describe('applyMove', () => {
  // -------------------------------------------------------------------------
  // Basic piece movement
  // -------------------------------------------------------------------------
  describe('basic piece movement', () => {
    it('moves a piece from source to destination', () => {
      const board = emptyBoard();
      board[6][4] = { type: 'pawn', color: 'white' };
      const state = makeState({ board });
      const move: Move = { from: { row: 6, col: 4 }, to: { row: 4, col: 4 } };

      const next = applyMove(state, move);

      expect(next.board[6][4]).toBeNull();
      expect(next.board[4][4]).toEqual({ type: 'pawn', color: 'white' });
    });

    it('clears the source square after move', () => {
      const board = emptyBoard();
      board[7][1] = { type: 'knight', color: 'white' };
      const state = makeState({ board });
      const move: Move = { from: { row: 7, col: 1 }, to: { row: 5, col: 2 } };

      const next = applyMove(state, move);

      expect(next.board[7][1]).toBeNull();
    });

    it('switches turn from white to black', () => {
      const board = emptyBoard();
      board[6][0] = { type: 'pawn', color: 'white' };
      const state = makeState({ board, currentTurn: 'white' });
      const move: Move = { from: { row: 6, col: 0 }, to: { row: 5, col: 0 } };

      const next = applyMove(state, move);

      expect(next.currentTurn).toBe('black');
    });

    it('switches turn from black to white', () => {
      const board = emptyBoard();
      board[1][0] = { type: 'pawn', color: 'black' };
      const state = makeState({ board, currentTurn: 'black' });
      const move: Move = { from: { row: 1, col: 0 }, to: { row: 2, col: 0 } };

      const next = applyMove(state, move);

      expect(next.currentTurn).toBe('white');
    });

    it('does not mutate the original state board', () => {
      const board = emptyBoard();
      board[6][4] = { type: 'pawn', color: 'white' };
      const state = makeState({ board });
      const originalPiece = state.board[6][4];
      const move: Move = { from: { row: 6, col: 4 }, to: { row: 4, col: 4 } };

      applyMove(state, move);

      expect(state.board[6][4]).toEqual(originalPiece);
      expect(state.board[4][4]).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  // Captures
  // -------------------------------------------------------------------------
  describe('captures', () => {
    it('removes the captured piece from destination', () => {
      const board = emptyBoard();
      board[6][4] = { type: 'pawn', color: 'white' };
      board[5][5] = { type: 'pawn', color: 'black' };
      const state = makeState({ board });
      const move: Move = { from: { row: 6, col: 4 }, to: { row: 5, col: 5 } };

      const next = applyMove(state, move);

      expect(next.board[5][5]).toEqual({ type: 'pawn', color: 'white' });
      expect(next.board[6][4]).toBeNull();
    });

    it('capturing a rook replaces it with the attacker', () => {
      const board = emptyBoard();
      board[0][0] = { type: 'rook', color: 'black' };
      board[7][0] = { type: 'rook', color: 'white' };
      const state = makeState({ board, currentTurn: 'white' });
      const move: Move = { from: { row: 7, col: 0 }, to: { row: 0, col: 0 } };

      const next = applyMove(state, move);

      expect(next.board[0][0]).toEqual({ type: 'rook', color: 'white' });
      expect(next.board[7][0]).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  // En passant
  // -------------------------------------------------------------------------
  describe('en passant', () => {
    it('removes the captured pawn when en passant is performed by white', () => {
      // White pawn at row 3, col 4; black pawn just moved to row 3, col 5
      // En passant target is row 2, col 5
      const board = emptyBoard();
      board[3][4] = { type: 'pawn', color: 'white' };
      board[3][5] = { type: 'pawn', color: 'black' };
      const state = makeState({
        board,
        currentTurn: 'white',
        enPassantTarget: { row: 2, col: 5 },
      });
      const move: Move = {
        from: { row: 3, col: 4 },
        to: { row: 2, col: 5 },
        isEnPassant: true,
      };

      const next = applyMove(state, move);

      // White pawn moves to en passant target square
      expect(next.board[2][5]).toEqual({ type: 'pawn', color: 'white' });
      // Source cleared
      expect(next.board[3][4]).toBeNull();
      // Captured black pawn removed (same row as attacker, same col as target)
      expect(next.board[3][5]).toBeNull();
    });

    it('removes the captured pawn when en passant is performed by black', () => {
      // Black pawn at row 4, col 3; white pawn just moved to row 4, col 2
      // En passant target is row 5, col 2
      const board = emptyBoard();
      board[4][3] = { type: 'pawn', color: 'black' };
      board[4][2] = { type: 'pawn', color: 'white' };
      const state = makeState({
        board,
        currentTurn: 'black',
        enPassantTarget: { row: 5, col: 2 },
      });
      const move: Move = {
        from: { row: 4, col: 3 },
        to: { row: 5, col: 2 },
        isEnPassant: true,
      };

      const next = applyMove(state, move);

      expect(next.board[5][2]).toEqual({ type: 'pawn', color: 'black' });
      expect(next.board[4][3]).toBeNull();
      expect(next.board[4][2]).toBeNull();
    });

    it('sets enPassantTarget when white pawn moves two squares', () => {
      const board = emptyBoard();
      board[6][4] = { type: 'pawn', color: 'white' };
      const state = makeState({ board, currentTurn: 'white' });
      const move: Move = { from: { row: 6, col: 4 }, to: { row: 4, col: 4 } };

      const next = applyMove(state, move);

      // En passant target is the square the pawn passed through (row 5, col 4)
      expect(next.enPassantTarget).toEqual({ row: 5, col: 4 });
    });

    it('sets enPassantTarget when black pawn moves two squares', () => {
      const board = emptyBoard();
      board[1][3] = { type: 'pawn', color: 'black' };
      const state = makeState({ board, currentTurn: 'black' });
      const move: Move = { from: { row: 1, col: 3 }, to: { row: 3, col: 3 } };

      const next = applyMove(state, move);

      expect(next.enPassantTarget).toEqual({ row: 2, col: 3 });
    });

    it('clears enPassantTarget when pawn moves only one square', () => {
      const board = emptyBoard();
      board[5][4] = { type: 'pawn', color: 'white' };
      const state = makeState({
        board,
        currentTurn: 'white',
        enPassantTarget: { row: 5, col: 2 },
      });
      const move: Move = { from: { row: 5, col: 4 }, to: { row: 4, col: 4 } };

      const next = applyMove(state, move);

      expect(next.enPassantTarget).toBeNull();
    });

    it('clears enPassantTarget after non-pawn move', () => {
      const board = emptyBoard();
      board[7][1] = { type: 'knight', color: 'white' };
      const state = makeState({
        board,
        currentTurn: 'white',
        enPassantTarget: { row: 5, col: 3 },
      });
      const move: Move = { from: { row: 7, col: 1 }, to: { row: 5, col: 2 } };

      const next = applyMove(state, move);

      expect(next.enPassantTarget).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  // Castling
  // -------------------------------------------------------------------------
  describe('castling', () => {
    it('moves white king and rook for kingside castling', () => {
      // Convention: row 7 = rank 1 (white back rank)
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };
      const state = makeState({ board, currentTurn: 'white' });
      const move: Move = {
        from: { row: 7, col: 4 },
        to: { row: 7, col: 6 },
        isCastling: true,
      };

      const next = applyMove(state, move);

      // King moves to g1 (col 6)
      expect(next.board[7][6]).toEqual({ type: 'king', color: 'white' });
      // Rook moves to f1 (col 5)
      expect(next.board[7][5]).toEqual({ type: 'rook', color: 'white' });
      // Original king square cleared
      expect(next.board[7][4]).toBeNull();
      // Original rook square cleared
      expect(next.board[7][7]).toBeNull();
    });

    it('moves white king and rook for queenside castling', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][0] = { type: 'rook', color: 'white' };
      const state = makeState({ board, currentTurn: 'white' });
      const move: Move = {
        from: { row: 7, col: 4 },
        to: { row: 7, col: 2 },
        isCastling: true,
      };

      const next = applyMove(state, move);

      // King moves to c1 (col 2)
      expect(next.board[7][2]).toEqual({ type: 'king', color: 'white' });
      // Rook moves to d1 (col 3)
      expect(next.board[7][3]).toEqual({ type: 'rook', color: 'white' });
      // Original king square cleared
      expect(next.board[7][4]).toBeNull();
      // Original rook square cleared
      expect(next.board[7][0]).toBeNull();
    });

    it('moves black king and rook for kingside castling', () => {
      // Convention: row 0 = rank 8 (black back rank)
      const board = emptyBoard();
      board[0][4] = { type: 'king', color: 'black' };
      board[0][7] = { type: 'rook', color: 'black' };
      const state = makeState({ board, currentTurn: 'black' });
      const move: Move = {
        from: { row: 0, col: 4 },
        to: { row: 0, col: 6 },
        isCastling: true,
      };

      const next = applyMove(state, move);

      expect(next.board[0][6]).toEqual({ type: 'king', color: 'black' });
      expect(next.board[0][5]).toEqual({ type: 'rook', color: 'black' });
      expect(next.board[0][4]).toBeNull();
      expect(next.board[0][7]).toBeNull();
    });

    it('moves black king and rook for queenside castling', () => {
      const board = emptyBoard();
      board[0][4] = { type: 'king', color: 'black' };
      board[0][0] = { type: 'rook', color: 'black' };
      const state = makeState({ board, currentTurn: 'black' });
      const move: Move = {
        from: { row: 0, col: 4 },
        to: { row: 0, col: 2 },
        isCastling: true,
      };

      const next = applyMove(state, move);

      expect(next.board[0][2]).toEqual({ type: 'king', color: 'black' });
      expect(next.board[0][3]).toEqual({ type: 'rook', color: 'black' });
      expect(next.board[0][4]).toBeNull();
      expect(next.board[0][0]).toBeNull();
    });

    it('revokes white kingside castling rights after white king moves', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };
      const state = makeState({ board, currentTurn: 'white' });
      const move: Move = {
        from: { row: 7, col: 4 },
        to: { row: 7, col: 6 },
        isCastling: true,
      };

      const next = applyMove(state, move);

      expect(next.castlingRights.whiteKingside).toBe(false);
      expect(next.castlingRights.whiteQueenside).toBe(false);
    });

    it('revokes black castling rights after black king moves', () => {
      const board = emptyBoard();
      board[0][4] = { type: 'king', color: 'black' };
      board[0][7] = { type: 'rook', color: 'black' };
      const state = makeState({ board, currentTurn: 'black' });
      const move: Move = {
        from: { row: 0, col: 4 },
        to: { row: 0, col: 6 },
        isCastling: true,
      };

      const next = applyMove(state, move);

      expect(next.castlingRights.blackKingside).toBe(false);
      expect(next.castlingRights.blackQueenside).toBe(false);
    });

    it('revokes white kingside castling right when white kingside rook moves', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };
      const state = makeState({ board, currentTurn: 'white' });
      const move: Move = { from: { row: 7, col: 7 }, to: { row: 6, col: 7 } };

      const next = applyMove(state, move);

      expect(next.castlingRights.whiteKingside).toBe(false);
      expect(next.castlingRights.whiteQueenside).toBe(true);
    });

    it('revokes white queenside castling right when white queenside rook moves', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][0] = { type: 'rook', color: 'white' };
      const state = makeState({ board, currentTurn: 'white' });
      const move: Move = { from: { row: 7, col: 0 }, to: { row: 6, col: 0 } };

      const next = applyMove(state, move);

      expect(next.castlingRights.whiteQueenside).toBe(false);
      expect(next.castlingRights.whiteKingside).toBe(true);
    });

    it('revokes black kingside castling right when black kingside rook moves', () => {
      const board = emptyBoard();
      board[0][4] = { type: 'king', color: 'black' };
      board[0][7] = { type: 'rook', color: 'black' };
      const state = makeState({ board, currentTurn: 'black' });
      const move: Move = { from: { row: 0, col: 7 }, to: { row: 1, col: 7 } };

      const next = applyMove(state, move);

      expect(next.castlingRights.blackKingside).toBe(false);
      expect(next.castlingRights.blackQueenside).toBe(true);
    });

    it('revokes black queenside castling right when black queenside rook moves', () => {
      const board = emptyBoard();
      board[0][4] = { type: 'king', color: 'black' };
      board[0][0] = { type: 'rook', color: 'black' };
      const state = makeState({ board, currentTurn: 'black' });
      const move: Move = { from: { row: 0, col: 0 }, to: { row: 1, col: 0 } };

      const next = applyMove(state, move);

      expect(next.castlingRights.blackQueenside).toBe(false);
      expect(next.castlingRights.blackKingside).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // Pawn promotion
  // -------------------------------------------------------------------------
  describe('pawn promotion', () => {
    it('promotes white pawn to queen when reaching row 0', () => {
      const board = emptyBoard();
      board[1][4] = { type: 'pawn', color: 'white' };
      const state = makeState({ board, currentTurn: 'white' });
      const move: Move = { from: { row: 1, col: 4 }, to: { row: 0, col: 4 } };

      const next = applyMove(state, move);

      expect(next.board[0][4]).toEqual({ type: 'queen', color: 'white' });
      expect(next.board[1][4]).toBeNull();
    });

    it('promotes white pawn to queen on diagonal capture at row 0', () => {
      const board = emptyBoard();
      board[1][4] = { type: 'pawn', color: 'white' };
      board[0][5] = { type: 'rook', color: 'black' };
      const state = makeState({ board, currentTurn: 'white' });
      const move: Move = { from: { row: 1, col: 4 }, to: { row: 0, col: 5 } };

      const next = applyMove(state, move);

      expect(next.board[0][5]).toEqual({ type: 'queen', color: 'white' });
      expect(next.board[1][4]).toBeNull();
    });

    it('promotes black pawn to queen when reaching row 7', () => {
      const board = emptyBoard();
      board[6][3] = { type: 'pawn', color: 'black' };
      const state = makeState({ board, currentTurn: 'black' });
      const move: Move = { from: { row: 6, col: 3 }, to: { row: 7, col: 3 } };

      const next = applyMove(state, move);

      expect(next.board[7][3]).toEqual({ type: 'queen', color: 'black' });
      expect(next.board[6][3]).toBeNull();
    });

    it('promotes black pawn to queen on diagonal capture at row 7', () => {
      const board = emptyBoard();
      board[6][3] = { type: 'pawn', color: 'black' };
      board[7][2] = { type: 'bishop', color: 'white' };
      const state = makeState({ board, currentTurn: 'black' });
      const move: Move = { from: { row: 6, col: 3 }, to: { row: 7, col: 2 } };

      const next = applyMove(state, move);

      expect(next.board[7][2]).toEqual({ type: 'queen', color: 'black' });
    });

    it('respects explicit promotion type when provided', () => {
      const board = emptyBoard();
      board[1][4] = { type: 'pawn', color: 'white' };
      const state = makeState({ board, currentTurn: 'white' });
      const move: Move = {
        from: { row: 1, col: 4 },
        to: { row: 0, col: 4 },
        promotion: 'queen',
      };

      const next = applyMove(state, move);

      expect(next.board[0][4]).toEqual({ type: 'queen', color: 'white' });
    });

    it('does not promote a pawn that has not reached the last rank', () => {
      const board = emptyBoard();
      board[3][4] = { type: 'pawn', color: 'white' };
      const state = makeState({ board, currentTurn: 'white' });
      const move: Move = { from: { row: 3, col: 4 }, to: { row: 2, col: 4 } };

      const next = applyMove(state, move);

      expect(next.board[2][4]).toEqual({ type: 'pawn', color: 'white' });
    });
  });

  // -------------------------------------------------------------------------
  // State immutability / return value
  // -------------------------------------------------------------------------
  describe('state immutability', () => {
    it('returns a new GameState object', () => {
      const board = emptyBoard();
      board[6][4] = { type: 'pawn', color: 'white' };
      const state = makeState({ board });
      const move: Move = { from: { row: 6, col: 4 }, to: { row: 4, col: 4 } };

      const next = applyMove(state, move);

      expect(next).not.toBe(state);
    });

    it('returns a new board array', () => {
      const board = emptyBoard();
      board[6][4] = { type: 'pawn', color: 'white' };
      const state = makeState({ board });
      const move: Move = { from: { row: 6, col: 4 }, to: { row: 4, col: 4 } };

      const next = applyMove(state, move);

      expect(next.board).not.toBe(state.board);
    });

    it('does not mutate the original castlingRights', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };
      const state = makeState({ board, currentTurn: 'white' });
      const originalRights = { ...state.castlingRights };
      const move: Move = {
        from: { row: 7, col: 4 },
        to: { row: 7, col: 6 },
        isCastling: true,
      };

      applyMove(state, move);

      expect(state.castlingRights).toEqual(originalRights);
    });
  });

  // -------------------------------------------------------------------------
  // Combined scenario: full castling + turn switch + no en passant
  // -------------------------------------------------------------------------
  describe('combined scenarios', () => {
    it('performs white kingside castling and switches turn', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };
      const state = makeState({ board, currentTurn: 'white' });
      const move: Move = {
        from: { row: 7, col: 4 },
        to: { row: 7, col: 6 },
        isCastling: true,
      };

      const next = applyMove(state, move);

      expect(next.currentTurn).toBe('black');
      expect(next.board[7][6]).toEqual({ type: 'king', color: 'white' });
      expect(next.board[7][5]).toEqual({ type: 'rook', color: 'white' });
      expect(next.enPassantTarget).toBeNull();
    });

    it('performs en passant and switches turn', () => {
      const board = emptyBoard();
      board[3][4] = { type: 'pawn', color: 'white' };
      board[3][5] = { type: 'pawn', color: 'black' };
      const state = makeState({
        board,
        currentTurn: 'white',
        enPassantTarget: { row: 2, col: 5 },
      });
      const move: Move = {
        from: { row: 3, col: 4 },
        to: { row: 2, col: 5 },
        isEnPassant: true,
      };

      const next = applyMove(state, move);

      expect(next.currentTurn).toBe('black');
      expect(next.board[2][5]).toEqual({ type: 'pawn', color: 'white' });
      expect(next.board[3][5]).toBeNull();
      expect(next.enPassantTarget).toBeNull();
    });

    it('promotes pawn and switches turn', () => {
      const board = emptyBoard();
      board[1][0] = { type: 'pawn', color: 'white' };
      const state = makeState({ board, currentTurn: 'white' });
      const move: Move = { from: { row: 1, col: 0 }, to: { row: 0, col: 0 } };

      const next = applyMove(state, move);

      expect(next.currentTurn).toBe('black');
      expect(next.board[0][0]).toEqual({ type: 'queen', color: 'white' });
    });
  });

  // -------------------------------------------------------------------------
  // Rook movement without castling (verify rook just moves normally)
  // -------------------------------------------------------------------------
  describe('rook normal movement', () => {
    it('moves rook without triggering castling logic when isCastling not set', () => {
      const board = emptyBoard();
      board[7][0] = { type: 'rook', color: 'white' };
      board[7][4] = { type: 'king', color: 'white' };
      const state = makeState({ board, currentTurn: 'white' });
      const move: Move = { from: { row: 7, col: 0 }, to: { row: 3, col: 0 } };

      const next = applyMove(state, move);

      expect(next.board[3][0]).toEqual({ type: 'rook', color: 'white' });
      expect(next.board[7][0]).toBeNull();
      // No rook should appear at castling positions
      expect(next.board[7][3]).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  // King movement (non-castling)
  // -------------------------------------------------------------------------
  describe('king normal movement', () => {
    it('moves king one square normally', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      const state = makeState({ board, currentTurn: 'white' });
      const move: Move = { from: { row: 7, col: 4 }, to: { row: 6, col: 4 } };

      const next = applyMove(state, move);

      expect(next.board[6][4]).toEqual({ type: 'king', color: 'white' });
      expect(next.board[7][4]).toBeNull();
      expect(next.castlingRights.whiteKingside).toBe(false);
      expect(next.castlingRights.whiteQueenside).toBe(false);
    });
  });
});