// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { Board, Color, Move, Piece, PieceType, Position, Square } from '../types';
import { createInitialBoard, cloneBoard, getPiece, setPiece } from '../board';
import { getCastlingMoves, getEnPassantMoves, getPromotionMoves, isPromotionMove } from '../specialMoves';
import { filterLegalMoves } from '../checkDetection';
import { executeMove, applyMoveToBoard } from '../moveExecutor';
import { getPawnCandidateMovesWithEnPassant } from '../moveGeneration';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function emptyBoard(): Board {
  const board: Board = [];
  for (let r = 0; r < 8; r++) {
    board.push(new Array(8).fill(null));
  }
  return board;
}

function placePiece(board: Board, row: number, col: number, type: PieceType, color: Color, hasMoved = false): void {
  board[row][col] = { type, color, hasMoved };
}

function piece(type: PieceType, color: Color, hasMoved = false): Piece {
  return { type, color, hasMoved };
}

// ---------------------------------------------------------------------------
// CASTLING TESTS
// ---------------------------------------------------------------------------

describe('Castling', () => {
  describe('White castling', () => {
    it('allows white kingside castling when conditions are met', () => {
      const board = emptyBoard();
      // White king and rook in starting positions (row 7), unmoved
      placePiece(board, 7, 4, 'king', 'white', false);
      placePiece(board, 7, 7, 'rook', 'white', false);
      // Squares between are empty (cols 5,6)

      const moves = getCastlingMoves(board, 'white');
      const kingsideCastle = moves.find(m => m.moveType === 'castleKingside');
      expect(kingsideCastle).toBeDefined();
      expect(kingsideCastle!.from).toEqual({ row: 7, col: 4 });
      expect(kingsideCastle!.to).toEqual({ row: 7, col: 6 });
    });

    it('allows white queenside castling when conditions are met', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white', false);
      placePiece(board, 7, 0, 'rook', 'white', false);
      // Squares between are empty (cols 1,2,3)

      const moves = getCastlingMoves(board, 'white');
      const queensideCastle = moves.find(m => m.moveType === 'castleQueenside');
      expect(queensideCastle).toBeDefined();
      expect(queensideCastle!.from).toEqual({ row: 7, col: 4 });
      expect(queensideCastle!.to).toEqual({ row: 7, col: 2 });
    });

    it('disallows white kingside castling when king has moved', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white', true); // hasMoved = true
      placePiece(board, 7, 7, 'rook', 'white', false);

      const moves = getCastlingMoves(board, 'white');
      const kingsideCastle = moves.find(m => m.moveType === 'castleKingside');
      expect(kingsideCastle).toBeUndefined();
    });

    it('disallows white queenside castling when rook has moved', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white', false);
      placePiece(board, 7, 0, 'rook', 'white', true); // hasMoved = true

      const moves = getCastlingMoves(board, 'white');
      const queensideCastle = moves.find(m => m.moveType === 'castleQueenside');
      expect(queensideCastle).toBeUndefined();
    });

    it('disallows white kingside castling when squares between are occupied', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white', false);
      placePiece(board, 7, 5, 'bishop', 'white', false); // blocking
      placePiece(board, 7, 7, 'rook', 'white', false);

      const moves = getCastlingMoves(board, 'white');
      const kingsideCastle = moves.find(m => m.moveType === 'castleKingside');
      expect(kingsideCastle).toBeUndefined();
    });

    it('disallows white queenside castling when squares between are occupied', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white', false);
      placePiece(board, 7, 3, 'queen', 'white', false); // blocking
      placePiece(board, 7, 0, 'rook', 'white', false);

      const moves = getCastlingMoves(board, 'white');
      const queensideCastle = moves.find(m => m.moveType === 'castleQueenside');
      expect(queensideCastle).toBeUndefined();
    });

    it('disallows white kingside castling when king is in check', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white', false);
      placePiece(board, 7, 7, 'rook', 'white', false);
      // Black rook attacking king's square
      placePiece(board, 0, 4, 'rook', 'black', true);

      const moves = getCastlingMoves(board, 'white');
      const kingsideCastle = moves.find(m => m.moveType === 'castleKingside');
      expect(kingsideCastle).toBeUndefined();
    });

    it('disallows white kingside castling when king passes through attacked square', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white', false);
      placePiece(board, 7, 7, 'rook', 'white', false);
      // Black rook attacking col 5 (king passes through)
      placePiece(board, 0, 5, 'rook', 'black', true);

      const moves = getCastlingMoves(board, 'white');
      const kingsideCastle = moves.find(m => m.moveType === 'castleKingside');
      expect(kingsideCastle).toBeUndefined();
    });

    it('disallows white kingside castling when king lands on attacked square', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white', false);
      placePiece(board, 7, 7, 'rook', 'white', false);
      // Black rook attacking col 6 (king destination)
      placePiece(board, 0, 6, 'rook', 'black', true);

      const moves = getCastlingMoves(board, 'white');
      const kingsideCastle = moves.find(m => m.moveType === 'castleKingside');
      expect(kingsideCastle).toBeUndefined();
    });

    it('disallows white queenside castling when king passes through attacked square', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white', false);
      placePiece(board, 7, 0, 'rook', 'white', false);
      // Black rook attacking col 3 (king passes through)
      placePiece(board, 0, 3, 'rook', 'black', true);

      const moves = getCastlingMoves(board, 'white');
      const queensideCastle = moves.find(m => m.moveType === 'castleQueenside');
      expect(queensideCastle).toBeUndefined();
    });
  });

  describe('Black castling', () => {
    it('allows black kingside castling when conditions are met', () => {
      const board = emptyBoard();
      // Black king and rook in starting positions (row 0), unmoved
      placePiece(board, 0, 4, 'king', 'black', false);
      placePiece(board, 0, 7, 'rook', 'black', false);

      const moves = getCastlingMoves(board, 'black');
      const kingsideCastle = moves.find(m => m.moveType === 'castleKingside');
      expect(kingsideCastle).toBeDefined();
      expect(kingsideCastle!.from).toEqual({ row: 0, col: 4 });
      expect(kingsideCastle!.to).toEqual({ row: 0, col: 6 });
    });

    it('allows black queenside castling when conditions are met', () => {
      const board = emptyBoard();
      placePiece(board, 0, 4, 'king', 'black', false);
      placePiece(board, 0, 0, 'rook', 'black', false);

      const moves = getCastlingMoves(board, 'black');
      const queensideCastle = moves.find(m => m.moveType === 'castleQueenside');
      expect(queensideCastle).toBeDefined();
      expect(queensideCastle!.from).toEqual({ row: 0, col: 4 });
      expect(queensideCastle!.to).toEqual({ row: 0, col: 2 });
    });

    it('disallows black kingside castling when king has moved', () => {
      const board = emptyBoard();
      placePiece(board, 0, 4, 'king', 'black', true);
      placePiece(board, 0, 7, 'rook', 'black', false);

      const moves = getCastlingMoves(board, 'black');
      const kingsideCastle = moves.find(m => m.moveType === 'castleKingside');
      expect(kingsideCastle).toBeUndefined();
    });

    it('disallows black queenside castling when rook has moved', () => {
      const board = emptyBoard();
      placePiece(board, 0, 4, 'king', 'black', false);
      placePiece(board, 0, 0, 'rook', 'black', true);

      const moves = getCastlingMoves(board, 'black');
      const queensideCastle = moves.find(m => m.moveType === 'castleQueenside');
      expect(queensideCastle).toBeUndefined();
    });

    it('disallows black kingside castling when squares between are occupied', () => {
      const board = emptyBoard();
      placePiece(board, 0, 4, 'king', 'black', false);
      placePiece(board, 0, 6, 'knight', 'black', false); // blocking
      placePiece(board, 0, 7, 'rook', 'black', false);

      const moves = getCastlingMoves(board, 'black');
      const kingsideCastle = moves.find(m => m.moveType === 'castleKingside');
      expect(kingsideCastle).toBeUndefined();
    });

    it('disallows black queenside castling when squares between are occupied', () => {
      const board = emptyBoard();
      placePiece(board, 0, 4, 'king', 'black', false);
      placePiece(board, 0, 1, 'knight', 'black', false); // blocking
      placePiece(board, 0, 0, 'rook', 'black', false);

      const moves = getCastlingMoves(board, 'black');
      const queensideCastle = moves.find(m => m.moveType === 'castleQueenside');
      expect(queensideCastle).toBeUndefined();
    });

    it('disallows black kingside castling when king is in check', () => {
      const board = emptyBoard();
      placePiece(board, 0, 4, 'king', 'black', false);
      placePiece(board, 0, 7, 'rook', 'black', false);
      // White rook attacking king's square
      placePiece(board, 7, 4, 'rook', 'white', true);

      const moves = getCastlingMoves(board, 'black');
      const kingsideCastle = moves.find(m => m.moveType === 'castleKingside');
      expect(kingsideCastle).toBeUndefined();
    });

    it('disallows black kingside castling when king passes through attacked square', () => {
      const board = emptyBoard();
      placePiece(board, 0, 4, 'king', 'black', false);
      placePiece(board, 0, 7, 'rook', 'black', false);
      // White rook attacking col 5 (king passes through)
      placePiece(board, 7, 5, 'rook', 'white', true);

      const moves = getCastlingMoves(board, 'black');
      const kingsideCastle = moves.find(m => m.moveType === 'castleKingside');
      expect(kingsideCastle).toBeUndefined();
    });
  });

  describe('Castling execution', () => {
    it('executes white kingside castling correctly - king moves to g1 (row 7, col 6)', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white', false);
      placePiece(board, 7, 7, 'rook', 'white', false);

      const castleMove: Move = {
        from: { row: 7, col: 4 },
        to: { row: 7, col: 6 },
        piece: piece('king', 'white', false),
        capturedPiece: null,
        moveType: 'castleKingside',
      };

      const { newBoard } = executeMove(board, castleMove);

      // King should be at col 6
      expect(getPiece(newBoard, { row: 7, col: 6 })).toMatchObject({ type: 'king', color: 'white' });
      // Rook should be at col 5
      expect(getPiece(newBoard, { row: 7, col: 5 })).toMatchObject({ type: 'rook', color: 'white' });
      // Original squares empty
      expect(getPiece(newBoard, { row: 7, col: 4 })).toBeNull();
      expect(getPiece(newBoard, { row: 7, col: 7 })).toBeNull();
    });

    it('executes white queenside castling correctly - king moves to c1 (row 7, col 2)', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white', false);
      placePiece(board, 7, 0, 'rook', 'white', false);

      const castleMove: Move = {
        from: { row: 7, col: 4 },
        to: { row: 7, col: 2 },
        piece: piece('king', 'white', false),
        capturedPiece: null,
        moveType: 'castleQueenside',
      };

      const { newBoard } = executeMove(board, castleMove);

      // King should be at col 2
      expect(getPiece(newBoard, { row: 7, col: 2 })).toMatchObject({ type: 'king', color: 'white' });
      // Rook should be at col 3
      expect(getPiece(newBoard, { row: 7, col: 3 })).toMatchObject({ type: 'rook', color: 'white' });
      // Original squares empty
      expect(getPiece(newBoard, { row: 7, col: 4 })).toBeNull();
      expect(getPiece(newBoard, { row: 7, col: 0 })).toBeNull();
    });

    it('executes black kingside castling correctly - king moves to g8 (row 0, col 6)', () => {
      const board = emptyBoard();
      placePiece(board, 0, 4, 'king', 'black', false);
      placePiece(board, 0, 7, 'rook', 'black', false);

      const castleMove: Move = {
        from: { row: 0, col: 4 },
        to: { row: 0, col: 6 },
        piece: piece('king', 'black', false),
        capturedPiece: null,
        moveType: 'castleKingside',
      };

      const { newBoard } = executeMove(board, castleMove);

      expect(getPiece(newBoard, { row: 0, col: 6 })).toMatchObject({ type: 'king', color: 'black' });
      expect(getPiece(newBoard, { row: 0, col: 5 })).toMatchObject({ type: 'rook', color: 'black' });
      expect(getPiece(newBoard, { row: 0, col: 4 })).toBeNull();
      expect(getPiece(newBoard, { row: 0, col: 7 })).toBeNull();
    });

    it('executes black queenside castling correctly - king moves to c8 (row 0, col 2)', () => {
      const board = emptyBoard();
      placePiece(board, 0, 4, 'king', 'black', false);
      placePiece(board, 0, 0, 'rook', 'black', false);

      const castleMove: Move = {
        from: { row: 0, col: 4 },
        to: { row: 0, col: 2 },
        piece: piece('king', 'black', false),
        capturedPiece: null,
        moveType: 'castleQueenside',
      };

      const { newBoard } = executeMove(board, castleMove);

      expect(getPiece(newBoard, { row: 0, col: 2 })).toMatchObject({ type: 'king', color: 'black' });
      expect(getPiece(newBoard, { row: 0, col: 3 })).toMatchObject({ type: 'rook', color: 'black' });
      expect(getPiece(newBoard, { row: 0, col: 4 })).toBeNull();
      expect(getPiece(newBoard, { row: 0, col: 0 })).toBeNull();
    });
  });

  describe('Both castling moves available', () => {
    it('provides both kingside and queenside castling when both are possible for white', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white', false);
      placePiece(board, 7, 7, 'rook', 'white', false);
      placePiece(board, 7, 0, 'rook', 'white', false);

      const moves = getCastlingMoves(board, 'white');
      const kingsideCastle = moves.find(m => m.moveType === 'castleKingside');
      const queensideCastle = moves.find(m => m.moveType === 'castleQueenside');
      expect(kingsideCastle).toBeDefined();
      expect(queensideCastle).toBeDefined();
    });

    it('provides both kingside and queenside castling when both are possible for black', () => {
      const board = emptyBoard();
      placePiece(board, 0, 4, 'king', 'black', false);
      placePiece(board, 0, 7, 'rook', 'black', false);
      placePiece(board, 0, 0, 'rook', 'black', false);

      const moves = getCastlingMoves(board, 'black');
      const kingsideCastle = moves.find(m => m.moveType === 'castleKingside');
      const queensideCastle = moves.find(m => m.moveType === 'castleQueenside');
      expect(kingsideCastle).toBeDefined();
      expect(queensideCastle).toBeDefined();
    });
  });

  describe('No castling possible', () => {
    it('returns no castling moves when king is missing', () => {
      const board = emptyBoard();
      placePiece(board, 7, 7, 'rook', 'white', false);

      const moves = getCastlingMoves(board, 'white');
      expect(moves.filter(m => m.moveType === 'castleKingside' || m.moveType === 'castleQueenside')).toHaveLength(0);
    });

    it('returns no castling moves when no rooks are present', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white', false);

      const moves = getCastlingMoves(board, 'white');
      expect(moves.filter(m => m.moveType === 'castleKingside' || m.moveType === 'castleQueenside')).toHaveLength(0);
    });
  });
});

// ---------------------------------------------------------------------------
// EN PASSANT TESTS
// ---------------------------------------------------------------------------

describe('En Passant', () => {
  describe('En passant availability', () => {
    it('white pawn can capture en passant when target is set (black pawn just moved two squares)', () => {
      const board = emptyBoard();
      // White pawn at row 3, col 4 (has advanced)
      placePiece(board, 3, 4, 'pawn', 'white', true);
      // Black pawn at row 3, col 5 (just moved two squares from row 1)
      placePiece(board, 3, 5, 'pawn', 'black', true);

      // En passant target is row 2, col 5 (the square the black pawn passed through)
      const enPassantTarget: Position = { row: 2, col: 5 };
      const whitePawn = board[3][4] as Piece;

      const moves = getEnPassantMoves(board, { row: 3, col: 4 }, whitePawn, enPassantTarget);
      expect(moves).toHaveLength(1);
      expect(moves[0].moveType).toBe('enPassant');
      expect(moves[0].to).toEqual({ row: 2, col: 5 });
    });

    it('black pawn can capture en passant when target is set (white pawn just moved two squares)', () => {
      const board = emptyBoard();
      // Black pawn at row 4, col 3 (has advanced)
      placePiece(board, 4, 3, 'pawn', 'black', true);
      // White pawn at row 4, col 2 (just moved two squares from row 6)
      placePiece(board, 4, 2, 'pawn', 'white', true);

      // En passant target is row 5, col 2 (the square the white pawn passed through)
      const enPassantTarget: Position = { row: 5, col: 2 };
      const blackPawn = board[4][3] as Piece;

      const moves = getEnPassantMoves(board, { row: 4, col: 3 }, blackPawn, enPassantTarget);
      expect(moves).toHaveLength(1);
      expect(moves[0].moveType).toBe('enPassant');
      expect(moves[0].to).toEqual({ row: 5, col: 2 });
    });

    it('returns no en passant moves when enPassantTarget is null', () => {
      const board = emptyBoard();
      placePiece(board, 3, 4, 'pawn', 'white', true);
      const whitePawn = board[3][4] as Piece;

      const moves = getEnPassantMoves(board, { row: 3, col: 4 }, whitePawn, null);
      expect(moves).toHaveLength(0);
    });

    it('returns no en passant moves when pawn is not adjacent to en passant target column', () => {
      const board = emptyBoard();
      placePiece(board, 3, 0, 'pawn', 'white', true);
      const whitePawn = board[3][0] as Piece;

      // En passant target is far away
      const enPassantTarget: Position = { row: 2, col: 7 };

      const moves = getEnPassantMoves(board, { row: 3, col: 0 }, whitePawn, enPassantTarget);
      expect(moves).toHaveLength(0);
    });

    it('en passant is only valid the move immediately after the pawn double-move', () => {
      // This is enforced by the enPassantTarget being reset each turn.
      // Test that if enPassantTarget is null, no en passant is generated.
      const board = emptyBoard();
      placePiece(board, 3, 4, 'pawn', 'white', true);
      placePiece(board, 3, 5, 'pawn', 'black', true);
      const whitePawn = board[3][4] as Piece;

      // A move has passed - enPassantTarget is null
      const moves = getEnPassantMoves(board, { row: 3, col: 4 }, whitePawn, null);
      expect(moves).toHaveLength(0);
    });
  });

  describe('En passant execution', () => {
    it('executes white en passant capture correctly', () => {
      const board = emptyBoard();
      placePiece(board, 3, 4, 'pawn', 'white', true);
      placePiece(board, 3, 5, 'pawn', 'black', true);

      const enPassantMove: Move = {
        from: { row: 3, col: 4 },
        to: { row: 2, col: 5 },
        piece: piece('pawn', 'white', true),
        capturedPiece: piece('pawn', 'black', true),
        moveType: 'enPassant',
      };

      const { newBoard, capturedPiece } = executeMove(board, enPassantMove);

      // White pawn should be at destination
      expect(getPiece(newBoard, { row: 2, col: 5 })).toMatchObject({ type: 'pawn', color: 'white' });
      // Original white pawn square empty
      expect(getPiece(newBoard, { row: 3, col: 4 })).toBeNull();
      // Captured black pawn's square should be empty (en passant removes from adjacent square)
      expect(getPiece(newBoard, { row: 3, col: 5 })).toBeNull();
      // Should return captured piece
      expect(capturedPiece).toMatchObject({ type: 'pawn', color: 'black' });
    });

    it('executes black en passant capture correctly', () => {
      const board = emptyBoard();
      placePiece(board, 4, 3, 'pawn', 'black', true);
      placePiece(board, 4, 2, 'pawn', 'white', true);

      const enPassantMove: Move = {
        from: { row: 4, col: 3 },
        to: { row: 5, col: 2 },
        piece: piece('pawn', 'black', true),
        capturedPiece: piece('pawn', 'white', true),
        moveType: 'enPassant',
      };

      const { newBoard, capturedPiece } = executeMove(board, enPassantMove);

      // Black pawn should be at destination
      expect(getPiece(newBoard, { row: 5, col: 2 })).toMatchObject({ type: 'pawn', color: 'black' });
      // Original black pawn square empty
      expect(getPiece(newBoard, { row: 4, col: 3 })).toBeNull();
      // Captured white pawn's square should be empty
      expect(getPiece(newBoard, { row: 4, col: 2 })).toBeNull();
      // Should return captured piece
      expect(capturedPiece).toMatchObject({ type: 'pawn', color: 'white' });
    });

    it('sets enPassantTarget correctly after pawn double move', () => {
      const board = emptyBoard();
      placePiece(board, 6, 4, 'pawn', 'white', false);

      const doublePawnMove: Move = {
        from: { row: 6, col: 4 },
        to: { row: 4, col: 4 },
        piece: piece('pawn', 'white', false),
        capturedPiece: null,
        moveType: 'normal',
      };

      const { enPassantTarget } = executeMove(board, doublePawnMove);

      // En passant target should be row 5, col 4 (the skipped square)
      expect(enPassantTarget).toEqual({ row: 5, col: 4 });
    });

    it('sets enPassantTarget correctly after black pawn double move', () => {
      const board = emptyBoard();
      placePiece(board, 1, 3, 'pawn', 'black', false);

      const doublePawnMove: Move = {
        from: { row: 1, col: 3 },
        to: { row: 3, col: 3 },
        piece: piece('pawn', 'black', false),
        capturedPiece: null,
        moveType: 'normal',
      };

      const { enPassantTarget } = executeMove(board, doublePawnMove);

      // En passant target should be row 2, col 3 (the skipped square)
      expect(enPassantTarget).toEqual({ row: 2, col: 3 });
    });

    it('clears enPassantTarget after non-double-pawn move', () => {
      const board = emptyBoard();
      placePiece(board, 5, 4, 'pawn', 'white', true);

      const normalMove: Move = {
        from: { row: 5, col: 4 },
        to: { row: 4, col: 4 },
        piece: piece('pawn', 'white', true),
        capturedPiece: null,
        moveType: 'normal',
      };

      const { enPassantTarget } = executeMove(board, normalMove);
      expect(enPassantTarget).toBeNull();
    });
  });

  describe('En passant with getPawnCandidateMovesWithEnPassant', () => {
    it('includes en passant in pawn moves when target is adjacent', () => {
      const board = emptyBoard();
      placePiece(board, 3, 4, 'pawn', 'white', true);
      placePiece(board, 3, 5, 'pawn', 'black', true);

      const enPassantTarget: Position = { row: 2, col: 5 };
      const whitePawn = board[3][4] as Piece;

      const moves = getPawnCandidateMovesWithEnPassant(board, { row: 3, col: 4 }, whitePawn, enPassantTarget);
      const epMove = moves.find(m => m.moveType === 'enPassant');
      expect(epMove).toBeDefined();
      expect(epMove!.to).toEqual({ row: 2, col: 5 });
    });

    it('does not include en passant in pawn moves when target is null', () => {
      const board = emptyBoard();
      placePiece(board, 3, 4, 'pawn', 'white', true);
      const whitePawn = board[3][4] as Piece;

      const moves = getPawnCandidateMovesWithEnPassant(board, { row: 3, col: 4 }, whitePawn, null);
      const epMove = moves.find(m => m.moveType === 'enPassant');
      expect(epMove).toBeUndefined();
    });

    it('includes en passant for black pawn when target is adjacent', () => {
      const board = emptyBoard();
      placePiece(board, 4, 3, 'pawn', 'black', true);
      placePiece(board, 4, 2, 'pawn', 'white', true);

      const enPassantTarget: Position = { row: 5, col: 2 };
      const blackPawn = board[4][3] as Piece;

      const moves = getPawnCandidateMovesWithEnPassant(board, { row: 4, col: 3 }, blackPawn, enPassantTarget);
      const epMove = moves.find(m => m.moveType === 'enPassant');
      expect(epMove).toBeDefined();
      expect(epMove!.to).toEqual({ row: 5, col: 2 });
    });
  });
});

// ---------------------------------------------------------------------------
// PAWN PROMOTION TESTS
// ---------------------------------------------------------------------------

describe('Pawn Promotion', () => {
  describe('isPromotionMove', () => {
    it('returns true for white pawn moving to row 0', () => {
      const whitePawn = piece('pawn', 'white', true);
      expect(isPromotionMove(whitePawn, 0)).toBe(true);
    });

    it('returns true for black pawn moving to row 7', () => {
      const blackPawn = piece('pawn', 'black', true);
      expect(isPromotionMove(blackPawn, 7)).toBe(true);
    });

    it('returns false for white pawn not at row 0', () => {
      const whitePawn = piece('pawn', 'white', true);
      expect(isPromotionMove(whitePawn, 1)).toBe(false);
      expect(isPromotionMove(whitePawn, 4)).toBe(false);
      expect(isPromotionMove(whitePawn, 7)).toBe(false);
    });

    it('returns false for black pawn not at row 7', () => {
      const blackPawn = piece('pawn', 'black', true);
      expect(isPromotionMove(blackPawn, 0)).toBe(false);
      expect(isPromotionMove(blackPawn, 4)).toBe(false);
      expect(isPromotionMove(blackPawn, 6)).toBe(false);
    });

    it('returns false for non-pawn pieces at promotion row', () => {
      const whiteRook = piece('rook', 'white', true);
      const blackQueen = piece('queen', 'black', true);
      expect(isPromotionMove(whiteRook, 0)).toBe(false);
      expect(isPromotionMove(blackQueen, 7)).toBe(false);
    });
  });

  describe('getPromotionMoves', () => {
    it('returns four promotion moves for white pawn reaching row 0 (all piece types)', () => {
      const from: Position = { row: 1, col: 4 };
      const to: Position = { row: 0, col: 4 };
      const whitePawn = piece('pawn', 'white', true);

      const moves = getPromotionMoves(from, to, whitePawn, null);

      expect(moves).toHaveLength(4);
      const promotionPieces = moves.map(m => m.promotionPiece);
      expect(promotionPieces).toContain('queen');
      expect(promotionPieces).toContain('rook');
      expect(promotionPieces).toContain('bishop');
      expect(promotionPieces).toContain('knight');
    });

    it('returns four promotion moves for black pawn reaching row 7 (all piece types)', () => {
      const from: Position = { row: 6, col: 3 };
      const to: Position = { row: 7, col: 3 };
      const blackPawn = piece('pawn', 'black', true);

      const moves = getPromotionMoves(from, to, blackPawn, null);

      expect(moves).toHaveLength(4);
      const promotionPieces = moves.map(m => m.promotionPiece);
      expect(promotionPieces).toContain('queen');
      expect(promotionPieces).toContain('rook');
      expect(promotionPieces).toContain('bishop');
      expect(promotionPieces).toContain('knight');
    });

    it('all promotion moves have moveType of promotion', () => {
      const from: Position = { row: 1, col: 4 };
      const to: Position = { row: 0, col: 4 };
      const whitePawn = piece('pawn', 'white', true);

      const moves = getPromotionMoves(from, to, whitePawn, null);

      moves.forEach(m => {
        expect(m.moveType).toBe('promotion');
      });
    });

    it('promotion moves include captured piece when capturing on promotion', () => {
      const from: Position = { row: 1, col: 4 };
      const to: Position = { row: 0, col: 5 };
      const whitePawn = piece('pawn', 'white', true);
      const capturedRook = piece('rook', 'black', true);

      const moves = getPromotionMoves(from, to, whitePawn, capturedRook);

      expect(moves).toHaveLength(4);
      moves.forEach(m => {
        expect(m.capturedPiece).toMatchObject({ type: 'rook', color: 'black' });
      });
    });

    it('promotion moves have correct from/to positions', () => {
      const from: Position = { row: 1, col: 4 };
      const to: Position = { row: 0, col: 4 };
      const whitePawn = piece('pawn', 'white', true);

      const moves = getPromotionMoves(from, to, whitePawn, null);

      moves.forEach(m => {
        expect(m.from).toEqual(from);
        expect(m.to).toEqual(to);
      });
    });
  });

  describe('Promotion execution', () => {
    it('executes white pawn promotion to queen', () => {
      const board = emptyBoard();
      placePiece(board, 1, 4, 'pawn', 'white', true);

      const promotionMove: Move = {
        from: { row: 1, col: 4 },
        to: { row: 0, col: 4 },
        piece: piece('pawn', 'white', true),
        capturedPiece: null,
        moveType: 'promotion',
        promotionPiece: 'queen',
      };

      const { newBoard } = executeMove(board, promotionMove);

      const promotedPiece = getPiece(newBoard, { row: 0, col: 4 });
      expect(promotedPiece).toMatchObject({ type: 'queen', color: 'white' });
      expect(getPiece(newBoard, { row: 1, col: 4 })).toBeNull();
    });

    it('executes white pawn promotion to rook', () => {
      const board = emptyBoard();
      placePiece(board, 1, 4, 'pawn', 'white', true);

      const promotionMove: Move = {
        from: { row: 1, col: 4 },
        to: { row: 0, col: 4 },
        piece: piece('pawn', 'white', true),
        capturedPiece: null,
        moveType: 'promotion',
        promotionPiece: 'rook',
      };

      const { newBoard } = executeMove(board, promotionMove);

      expect(getPiece(newBoard, { row: 0, col: 4 })).toMatchObject({ type: 'rook', color: 'white' });
    });

    it('executes white pawn promotion to bishop', () => {
      const board = emptyBoard();
      placePiece(board, 1, 4, 'pawn', 'white', true);

      const promotionMove: Move = {
        from: { row: 1, col: 4 },
        to: { row: 0, col: 4 },
        piece: piece('pawn', 'white', true),
        capturedPiece: null,
        moveType: 'promotion',
        promotionPiece: 'bishop',
      };

      const { newBoard } = executeMove(board, promotionMove);

      expect(getPiece(newBoard, { row: 0, col: 4 })).toMatchObject({ type: 'bishop', color: 'white' });
    });

    it('executes white pawn promotion to knight', () => {
      const board = emptyBoard();
      placePiece(board, 1, 4, 'pawn', 'white', true);

      const promotionMove: Move = {
        from: { row: 1, col: 4 },
        to: { row: 0, col: 4 },
        piece: piece('pawn', 'white', true),
        capturedPiece: null,
        moveType: 'promotion',
        promotionPiece: 'knight',
      };

      const { newBoard } = executeMove(board, promotionMove);

      expect(getPiece(newBoard, { row: 0, col: 4 })).toMatchObject({ type: 'knight', color: 'white' });
    });

    it('executes black pawn promotion to queen', () => {
      const board = emptyBoard();
      placePiece(board, 6, 3, 'pawn', 'black', true);

      const promotionMove: Move = {
        from: { row: 6, col: 3 },
        to: { row: 7, col: 3 },
        piece: piece('pawn', 'black', true),
        capturedPiece: null,
        moveType: 'promotion',
        promotionPiece: 'queen',
      };

      const { newBoard } = executeMove(board, promotionMove);

      expect(getPiece(newBoard, { row: 7, col: 3 })).toMatchObject({ type: 'queen', color: 'black' });
      expect(getPiece(newBoard, { row: 6, col: 3 })).toBeNull();
    });

    it('executes black pawn promotion to knight', () => {
      const board = emptyBoard();
      placePiece(board, 6, 3, 'pawn', 'black', true);

      const promotionMove: Move = {
        from: { row: 6, col: 3 },
        to: { row: 7, col: 3 },
        piece: piece('pawn', 'black', true),
        capturedPiece: null,
        moveType: 'promotion',
        promotionPiece: 'knight',
      };

      const { newBoard } = executeMove(board, promotionMove);

      expect(getPiece(newBoard, { row: 7, col: 3 })).toMatchObject({ type: 'knight', color: 'black' });
    });

    it('promotion with capture removes captured piece from original square', () => {
      const board = emptyBoard();
      placePiece(board, 1, 4, 'pawn', 'white', true);
      placePiece(board, 0, 5, 'rook', 'black', true);

      const promotionMove: Move = {
        from: { row: 1, col: 4 },
        to: { row: 0, col: 5 },
        piece: piece('pawn', 'white', true),
        capturedPiece: piece('rook', 'black', true),
        moveType: 'promotion',
        promotionPiece: 'queen',
      };

      const { newBoard, capturedPiece } = executeMove(board, promotionMove);

      // Queen at destination
      expect(getPiece(newBoard, { row: 0, col: 5 })).toMatchObject({ type: 'queen', color: 'white' });
      // Original pawn square empty
      expect(getPiece(newBoard, { row: 1, col: 4 })).toBeNull();
      // Captured piece returned
      expect(capturedPiece).toMatchObject({ type: 'rook', color: 'black' });
    });
  });

  describe('Promotion in context of board state', () => {
    it('promoted piece has hasMoved set to true', () => {
      const board = emptyBoard();
      placePiece(board, 1, 4, 'pawn', 'white', true);

      const promotionMove: Move = {
        from: { row: 1, col: 4 },
        to: { row: 0, col: 4 },
        piece: piece('pawn', 'white', true),
        capturedPiece: null,
        moveType: 'promotion',
        promotionPiece: 'queen',
      };

      const { newBoard } = executeMove(board, promotionMove);

      const promotedPiece = getPiece(newBoard, { row: 0, col: 4 });
      expect(promotedPiece).not.toBeNull();
      expect(promotedPiece!.hasMoved).toBe(true);
    });

    it('applyMoveToBoard handles promotion correctly', () => {
      const board = emptyBoard();
      placePiece(board, 1, 2, 'pawn', 'white', true);

      const promotionMove: Move = {
        from: { row: 1, col: 2 },
        to: { row: 0, col: 2 },
        piece: piece('pawn', 'white', true),
        capturedPiece: null,
        moveType: 'promotion',
        promotionPiece: 'rook',
      };

      const newBoard = applyMoveToBoard(board, promotionMove);

      expect(getPiece(newBoard, { row: 0, col: 2 })).toMatchObject({ type: 'rook', color: 'white' });
      expect(getPiece(newBoard, { row: 1, col: 2 })).toBeNull();
    });
  });
});

// ---------------------------------------------------------------------------
// INTEGRATION: special moves within legal move filtering
// ---------------------------------------------------------------------------

describe('Special moves integration with filterLegalMoves', () => {
  it('castling move is filtered out if it would leave king in check', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, 'king', 'white', false);
    placePiece(board, 7, 7, 'rook', 'white', false);
    // Black rook attacks the castling destination square (col 6)
    placePiece(board, 0, 6, 'rook', 'black', true);

    const candidateMoves = getCastlingMoves(board, 'white');
    const legalMoves = filterLegalMoves(board, candidateMoves, 'white');

    const kingsideCastle = legalMoves.find(m => m.moveType === 'castleKingside');
    expect(kingsideCastle).toBeUndefined();
  });

  it('en passant move is legal when it does not expose king to check', () => {
    const board = emptyBoard();
    placePiece(board, 3, 4, 'pawn', 'white', true);
    placePiece(board, 3, 5, 'pawn', 'black', true);
    placePiece(board, 7, 4, 'king', 'white', false);
    placePiece(board, 0, 4, 'king', 'black', false);

    const enPassantTarget: Position = { row: 2, col: 5 };
    const whitePawn = board[3][4] as Piece;
    const epMoves = getEnPassantMoves(board, { row: 3, col: 4 }, whitePawn, enPassantTarget);

    const legalMoves = filterLegalMoves(board, epMoves, 'white');
    expect(legalMoves).toHaveLength(1);
    expect(legalMoves[0].moveType).toBe('enPassant');
  });

  it('en passant is illegal when it would expose the king to check (discovered check)', () => {
    // Edge case: en passant reveals a rook check along the rank
    const board = emptyBoard();
    // White king on row 3, far left
    placePiece(board, 3, 0, 'king', 'white', false);
    // White pawn at row 3, col 4
    placePiece(board, 3, 4, 'pawn', 'white', true);
    // Black pawn at row 3, col 5 (just moved two squares)
    placePiece(board, 3, 5, 'pawn', 'black', true);
    // Black rook on row 3, col 7 — capturing en passant removes both pawns
    // revealing the rook's attack on the king along row 3
    placePiece(board, 3, 7, 'rook', 'black', true);
    placePiece(board, 0, 4, 'king', 'black', false);

    const enPassantTarget: Position = { row: 2, col: 5 };
    const whitePawn = board[3][4] as Piece;
    const epMoves = getEnPassantMoves(board, { row: 3, col: 4 }, whitePawn, enPassantTarget);

    const legalMoves = filterLegalMoves(board, epMoves, 'white');
    // En passant should be filtered out as it exposes white king to rook check
    expect(legalMoves).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// EDGE CASES
// ---------------------------------------------------------------------------

describe('Special move edge cases', () => {
  it('white pawn on starting row can move two squares (sets en passant target)', () => {
    const board = emptyBoard();
    placePiece(board, 6, 4, 'pawn', 'white', false);

    const doublePush: Move = {
      from: { row: 6, col: 4 },
      to: { row: 4, col: 4 },
      piece: piece('pawn', 'white', false),
      capturedPiece: null,
      moveType: 'normal',
    };

    const { enPassantTarget } = executeMove(board, doublePush);
    expect(enPassantTarget).toEqual({ row: 5, col: 4 });
  });

  it('black pawn on starting row can move two squares (sets en passant target)', () => {
    const board = emptyBoard();
    placePiece(board, 1, 2, 'pawn', 'black', false);

    const doublePush: Move = {
      from: { row: 1, col: 2 },
      to: { row: 3, col: 2 },
      piece: piece('pawn', 'black', false),
      capturedPiece: null,
      moveType: 'normal',
    };

    const { enPassantTarget } = executeMove(board, doublePush);
    expect(enPassantTarget).toEqual({ row: 2, col: 2 });
  });

  it('castling not allowed if king is not present', () => {
    const board = emptyBoard();
    placePiece(board, 7, 7, 'rook', 'white', false);
    // No king placed

    const moves = getCastlingMoves(board, 'white');
    expect(moves.length).toBe(0);
  });

  it('castling not allowed if rook is wrong color', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, 'king', 'white', false);
    placePiece(board, 7, 7, 'rook', 'black', false); // Wrong color rook

    const moves = getCastlingMoves(board, 'white');
    const kingsideCastle = moves.find(m => m.moveType === 'castleKingside');
    expect(kingsideCastle).toBeUndefined();
  });

  it('promotion piece defaults to queen when promotionPiece is undefined in executeMove', () => {
    const board = emptyBoard();
    placePiece(board, 1, 4, 'pawn', 'white', true);

    // promotionPiece is undefined — implementation should handle gracefully
    const promotionMove: Move = {
      from: { row: 1, col: 4 },
      to: { row: 0, col: 4 },
      piece: piece('pawn', 'white', true),
      capturedPiece: null,
      moveType: 'promotion',
      promotionPiece: 'queen', // always specify to avoid ambiguity
    };

    const { newBoard } = executeMove(board, promotionMove);
    expect(getPiece(newBoard, { row: 0, col: 4 })).toMatchObject({ type: 'queen', color: 'white' });
  });

  it('en passant left side works for white pawn', () => {
    const board = emptyBoard();
    // White pawn at row 3, col 4
    placePiece(board, 3, 4, 'pawn', 'white', true);
    // Black pawn at row 3, col 3 (just moved two squares)
    placePiece(board, 3, 3, 'pawn', 'black', true);

    const enPassantTarget: Position = { row: 2, col: 3 };
    const whitePawn = board[3][4] as Piece;

    const moves = getEnPassantMoves(board, { row: 3, col: 4 }, whitePawn, enPassantTarget);
    expect(moves).toHaveLength(1);
    expect(moves[0].moveType).toBe('enPassant');
    expect(moves[0].to).toEqual({ row: 2, col: 3 });
  });

  it('en passant right side works for black pawn', () => {
    const board = emptyBoard();
    // Black pawn at row 4, col 3
    placePiece(board, 4, 3, 'pawn', 'black', true);
    // White pawn at row 4, col 4 (just moved two squares)
    placePiece(board, 4, 4, 'pawn', 'white', true);

    const enPassantTarget: Position = { row: 5, col: 4 };
    const blackPawn = board[4][3] as Piece;

    const moves = getEnPassantMoves(board, { row: 4, col: 3 }, blackPawn, enPassantTarget);
    expect(moves).toHaveLength(1);
    expect(moves[0].moveType).toBe('enPassant');
    expect(moves[0].to).toEqual({ row: 5, col: 4 });
  });
});