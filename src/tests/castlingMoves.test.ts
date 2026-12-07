// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { GameState, Piece, Color, CastlingRights, Move } from '../types';
import { getCastlingMoves } from '../moves/castlingMoves';

function emptyBoard(): (Piece | null)[][] {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

describe('getCastlingMoves', () => {
  // CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)

  describe('White castling (row 7)', () => {
    it('returns kingside castling move when rights exist and path is clear', () => {
      const board = emptyBoard();
      // Place white king on e1 (row 7, col 4)
      board[7][4] = { type: 'king', color: 'white' };
      // Place white kingside rook on h1 (row 7, col 7)
      board[7][7] = { type: 'rook', color: 'white' };
      // f1 (col 5) and g1 (col 6) are empty

      const castlingRights: CastlingRights = {
        whiteKingside: true,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);

      expect(moves.length).toBe(1);
      expect(moves[0].from).toEqual({ row: 7, col: 4 });
      expect(moves[0].to).toEqual({ row: 7, col: 6 });
      expect(moves[0].isCastling).toBe(true);
    });

    it('returns queenside castling move when rights exist and path is clear', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][0] = { type: 'rook', color: 'white' };
      // b1 (col 1), c1 (col 2), d1 (col 3) are empty

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: true,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);

      expect(moves.length).toBe(1);
      expect(moves[0].from).toEqual({ row: 7, col: 4 });
      expect(moves[0].to).toEqual({ row: 7, col: 2 });
      expect(moves[0].isCastling).toBe(true);
    });

    it('returns both kingside and queenside castling moves when both rights exist and paths are clear', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };
      board[7][0] = { type: 'rook', color: 'white' };

      const castlingRights: CastlingRights = {
        whiteKingside: true,
        whiteQueenside: true,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);

      expect(moves.length).toBe(2);
      const tos = moves.map(m => m.to.col).sort();
      expect(tos).toContain(2); // queenside
      expect(tos).toContain(6); // kingside
    });

    it('does not return kingside castling when path is blocked (piece on f1)', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };
      board[7][5] = { type: 'bishop', color: 'white' }; // blocks f1

      const castlingRights: CastlingRights = {
        whiteKingside: true,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('does not return kingside castling when path is blocked (piece on g1)', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };
      board[7][6] = { type: 'knight', color: 'white' }; // blocks g1

      const castlingRights: CastlingRights = {
        whiteKingside: true,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('does not return queenside castling when path is blocked (piece on b1)', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][0] = { type: 'rook', color: 'white' };
      board[7][1] = { type: 'knight', color: 'white' }; // blocks b1

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: true,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('does not return queenside castling when path is blocked (piece on c1)', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][0] = { type: 'rook', color: 'white' };
      board[7][2] = { type: 'bishop', color: 'white' }; // blocks c1

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: true,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('does not return queenside castling when path is blocked (piece on d1)', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][0] = { type: 'rook', color: 'white' };
      board[7][3] = { type: 'queen', color: 'white' }; // blocks d1

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: true,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('does not return kingside castling when castling right is false', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('does not return queenside castling when castling right is false', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][0] = { type: 'rook', color: 'white' };

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('does not return kingside castling when king passes through attacked square (f1 attacked)', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };
      // Place a black rook on f8 to attack f1 (row 7, col 5)
      board[0][5] = { type: 'rook', color: 'black' };

      const castlingRights: CastlingRights = {
        whiteKingside: true,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('does not return kingside castling when king passes through attacked square (g1 attacked)', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };
      // Place a black rook on g8 to attack g1 (row 7, col 6)
      board[0][6] = { type: 'rook', color: 'black' };

      const castlingRights: CastlingRights = {
        whiteKingside: true,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('does not return any castling when king is in check (e1 attacked)', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };
      board[7][0] = { type: 'rook', color: 'white' };
      // Place a black rook attacking e1 (king's current square, row 7, col 4)
      board[0][4] = { type: 'rook', color: 'black' };

      const castlingRights: CastlingRights = {
        whiteKingside: true,
        whiteQueenside: true,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('does not return queenside castling when king passes through attacked square (d1 attacked)', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][0] = { type: 'rook', color: 'white' };
      // Place a black rook attacking d1 (row 7, col 3)
      board[0][3] = { type: 'rook', color: 'black' };

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: true,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('does not return queenside castling when king destination square is attacked (c1 attacked)', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][0] = { type: 'rook', color: 'white' };
      // Place a black rook attacking c1 (row 7, col 2)
      board[0][2] = { type: 'rook', color: 'black' };

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: true,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(0);
    });
  });

  describe('Black castling (row 0)', () => {
    it('returns kingside castling move for black when rights exist and path is clear', () => {
      const board = emptyBoard();
      // Place black king on e8 (row 0, col 4)
      board[0][4] = { type: 'king', color: 'black' };
      // Place black kingside rook on h8 (row 0, col 7)
      board[0][7] = { type: 'rook', color: 'black' };
      // f8 (col 5) and g8 (col 6) are empty

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: true,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'black', castlingRights);

      expect(moves.length).toBe(1);
      expect(moves[0].from).toEqual({ row: 0, col: 4 });
      expect(moves[0].to).toEqual({ row: 0, col: 6 });
      expect(moves[0].isCastling).toBe(true);
    });

    it('returns queenside castling move for black when rights exist and path is clear', () => {
      const board = emptyBoard();
      board[0][4] = { type: 'king', color: 'black' };
      board[0][0] = { type: 'rook', color: 'black' };
      // b8 (col 1), c8 (col 2), d8 (col 3) are empty

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: true,
      };

      const moves = getCastlingMoves(board, 'black', castlingRights);

      expect(moves.length).toBe(1);
      expect(moves[0].from).toEqual({ row: 0, col: 4 });
      expect(moves[0].to).toEqual({ row: 0, col: 2 });
      expect(moves[0].isCastling).toBe(true);
    });

    it('returns both castling moves for black when both rights exist and paths are clear', () => {
      const board = emptyBoard();
      board[0][4] = { type: 'king', color: 'black' };
      board[0][7] = { type: 'rook', color: 'black' };
      board[0][0] = { type: 'rook', color: 'black' };

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: true,
        blackQueenside: true,
      };

      const moves = getCastlingMoves(board, 'black', castlingRights);

      expect(moves.length).toBe(2);
      const tos = moves.map(m => m.to.col).sort();
      expect(tos).toContain(2);
      expect(tos).toContain(6);
    });

    it('does not return kingside castling for black when path is blocked (piece on f8)', () => {
      const board = emptyBoard();
      board[0][4] = { type: 'king', color: 'black' };
      board[0][7] = { type: 'rook', color: 'black' };
      board[0][5] = { type: 'bishop', color: 'black' };

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: true,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'black', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('does not return queenside castling for black when path is blocked (piece on b8)', () => {
      const board = emptyBoard();
      board[0][4] = { type: 'king', color: 'black' };
      board[0][0] = { type: 'rook', color: 'black' };
      board[0][1] = { type: 'knight', color: 'black' };

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: true,
      };

      const moves = getCastlingMoves(board, 'black', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('does not return kingside castling for black when king passes through attacked square (f8)', () => {
      const board = emptyBoard();
      board[0][4] = { type: 'king', color: 'black' };
      board[0][7] = { type: 'rook', color: 'black' };
      // White rook attacks f8 (row 0, col 5)
      board[7][5] = { type: 'rook', color: 'white' };

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: true,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'black', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('does not return any castling for black when king is in check (e8 attacked)', () => {
      const board = emptyBoard();
      board[0][4] = { type: 'king', color: 'black' };
      board[0][7] = { type: 'rook', color: 'black' };
      board[0][0] = { type: 'rook', color: 'black' };
      // White rook attacks e8 (row 0, col 4)
      board[7][4] = { type: 'rook', color: 'white' };

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: true,
        blackQueenside: true,
      };

      const moves = getCastlingMoves(board, 'black', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('does not return kingside castling for black when castling right is false', () => {
      const board = emptyBoard();
      board[0][4] = { type: 'king', color: 'black' };
      board[0][7] = { type: 'rook', color: 'black' };

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'black', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('does not return queenside castling for black when castling right is false', () => {
      const board = emptyBoard();
      board[0][4] = { type: 'king', color: 'black' };
      board[0][0] = { type: 'rook', color: 'black' };

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'black', castlingRights);
      expect(moves.length).toBe(0);
    });
  });

  describe('Edge cases', () => {
    it('returns empty array when board has no king for the color', () => {
      const board = emptyBoard();
      board[7][0] = { type: 'rook', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };
      // No king placed

      const castlingRights: CastlingRights = {
        whiteKingside: true,
        whiteQueenside: true,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('returns empty array when all castling rights are false', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][0] = { type: 'rook', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };
      board[0][4] = { type: 'king', color: 'black' };
      board[0][0] = { type: 'rook', color: 'black' };
      board[0][7] = { type: 'rook', color: 'black' };

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      };

      const whiteMoves = getCastlingMoves(board, 'white', castlingRights);
      const blackMoves = getCastlingMoves(board, 'black', castlingRights);

      expect(whiteMoves.length).toBe(0);
      expect(blackMoves.length).toBe(0);
    });

    it('white queenside: b1 blocked but b1 is not in king path (b1 is not attacked check)', () => {
      // b1 (col 1) is part of the rook's path but not king's path; king goes e1->d1->c1
      // The rook path from a1 passes through b1, c1, d1
      // If b1 is occupied it still blocks the rook's path
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][0] = { type: 'rook', color: 'white' };
      // b1 is NOT blocked, c1 and d1 are clear
      // This is the happy path with queenside clear

      const castlingRights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: true,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(1);
      expect(moves[0].to).toEqual({ row: 7, col: 2 });
    });

    it('all pieces blocked on both sides for white returns empty', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };
      board[7][0] = { type: 'rook', color: 'white' };
      // Block all paths
      board[7][5] = { type: 'bishop', color: 'white' };
      board[7][6] = { type: 'knight', color: 'white' };
      board[7][1] = { type: 'knight', color: 'white' };
      board[7][2] = { type: 'bishop', color: 'white' };
      board[7][3] = { type: 'queen', color: 'white' };

      const castlingRights: CastlingRights = {
        whiteKingside: true,
        whiteQueenside: true,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(0);
    });

    it('castling moves have isCastling set to true', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };

      const castlingRights: CastlingRights = {
        whiteKingside: true,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(1);
      expect(moves[0].isCastling).toBe(true);
    });

    it('enemy pieces blocking the path prevent castling', () => {
      const board = emptyBoard();
      board[7][4] = { type: 'king', color: 'white' };
      board[7][7] = { type: 'rook', color: 'white' };
      board[7][5] = { type: 'bishop', color: 'black' }; // enemy piece on f1

      const castlingRights: CastlingRights = {
        whiteKingside: true,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      };

      const moves = getCastlingMoves(board, 'white', castlingRights);
      expect(moves.length).toBe(0);
    });
  });
});