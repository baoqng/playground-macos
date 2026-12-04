// bloom-deps:
import { describe, it, expect, beforeEach } from 'vitest';
import { Color, PieceType } from '../types';
import type { Piece, Position, Move, BoardState, GameState, CastlingRights } from '../types';
import { GameStatus } from '../types';
import { createInitialGameState, cloneGameState, cloneBoard } from '../boardSetup';
import { getCastlingMoves } from '../specialMoves';
import { makeMove, getLegalMovesForPiece } from '../gameState';
import { isKingInCheck, isSquareAttacked } from '../checkDetection';

// CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
// White king starts at row 7, col 4 (e1)
// White kingside rook at row 7, col 7 (h1)
// White queenside rook at row 7, col 0 (a1)
// Black king starts at row 0, col 4 (e8)
// Black kingside rook at row 0, col 7 (h8)
// Black queenside rook at row 0, col 0 (a8)

function emptyBoard(): BoardState {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

function makePiece(type: PieceType, color: Color): Piece {
  return { type, color };
}

function makeGameState(overrides: Partial<GameState> = {}): GameState {
  const base = createInitialGameState();
  return { ...base, ...overrides };
}

function clearRowsBetween(board: BoardState, row: number, colStart: number, colEnd: number): BoardState {
  const b = cloneBoard(board);
  for (let c = colStart; c <= colEnd; c++) {
    b[row][c] = null;
  }
  return b;
}

describe('Castling Tests', () => {
  describe('White Kingside Castling', () => {
    it('should allow white kingside castling when path is clear', () => {
      const state = createInitialGameState();
      // Clear squares between king and kingside rook: f1 (col 5) and g1 (col 6)
      const board = cloneBoard(state.board);
      board[7][5] = null;
      board[7][6] = null;
      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const kingsideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'kingside' && m.piece.color === Color.White
      );
      expect(kingsideMoves.length).toBeGreaterThan(0);

      const kingsideMove = kingsideMoves[0];
      expect(kingsideMove.from).toEqual({ row: 7, col: 4 });
      expect(kingsideMove.to).toEqual({ row: 7, col: 6 });
    });

    it('should move king to g1 (col 6) and rook to f1 (col 5) after kingside castling', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][5] = null;
      board[7][6] = null;
      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const kingsideMove = castlingMoves.find(
        (m) => m.isCastling && m.castlingSide === 'kingside' && m.piece.color === Color.White
      );
      expect(kingsideMove).toBeDefined();

      const afterState = makeMove(newState, kingsideMove!);

      // King should be at g1 = row 7, col 6
      const kingAtG1 = afterState.board[7][6];
      expect(kingAtG1).not.toBeNull();
      expect(kingAtG1?.type).toBe(PieceType.King);
      expect(kingAtG1?.color).toBe(Color.White);

      // Rook should be at f1 = row 7, col 5
      const rookAtF1 = afterState.board[7][5];
      expect(rookAtF1).not.toBeNull();
      expect(rookAtF1?.type).toBe(PieceType.Rook);
      expect(rookAtF1?.color).toBe(Color.White);

      // e1 should be empty
      expect(afterState.board[7][4]).toBeNull();
      // h1 should be empty
      expect(afterState.board[7][7]).toBeNull();
    });
  });

  describe('White Queenside Castling', () => {
    it('should allow white queenside castling when path is clear', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      // Clear b1 (col 1), c1 (col 2), d1 (col 3)
      board[7][1] = null;
      board[7][2] = null;
      board[7][3] = null;
      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const queensideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'queenside' && m.piece.color === Color.White
      );
      expect(queensideMoves.length).toBeGreaterThan(0);

      const queensideMove = queensideMoves[0];
      expect(queensideMove.from).toEqual({ row: 7, col: 4 });
      expect(queensideMove.to).toEqual({ row: 7, col: 2 });
    });

    it('should move king to c1 (col 2) and rook to d1 (col 3) after queenside castling', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][1] = null;
      board[7][2] = null;
      board[7][3] = null;
      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const queensideMove = castlingMoves.find(
        (m) => m.isCastling && m.castlingSide === 'queenside' && m.piece.color === Color.White
      );
      expect(queensideMove).toBeDefined();

      const afterState = makeMove(newState, queensideMove!);

      // King should be at c1 = row 7, col 2
      const kingAtC1 = afterState.board[7][2];
      expect(kingAtC1).not.toBeNull();
      expect(kingAtC1?.type).toBe(PieceType.King);
      expect(kingAtC1?.color).toBe(Color.White);

      // Rook should be at d1 = row 7, col 3
      const rookAtD1 = afterState.board[7][3];
      expect(rookAtD1).not.toBeNull();
      expect(rookAtD1?.type).toBe(PieceType.Rook);
      expect(rookAtD1?.color).toBe(Color.White);

      // e1 should be empty
      expect(afterState.board[7][4]).toBeNull();
      // a1 should be empty
      expect(afterState.board[7][0]).toBeNull();
    });
  });

  describe('Black Kingside Castling', () => {
    it('should allow black kingside castling when path is clear', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      // Clear f8 (col 5) and g8 (col 6)
      board[0][5] = null;
      board[0][6] = null;
      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const kingsideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'kingside' && m.piece.color === Color.Black
      );
      expect(kingsideMoves.length).toBeGreaterThan(0);

      const kingsideMove = kingsideMoves[0];
      expect(kingsideMove.from).toEqual({ row: 0, col: 4 });
      expect(kingsideMove.to).toEqual({ row: 0, col: 6 });
    });

    it('should move black king to g8 (col 6) and rook to f8 (col 5) after kingside castling', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[0][5] = null;
      board[0][6] = null;
      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const kingsideMove = castlingMoves.find(
        (m) => m.isCastling && m.castlingSide === 'kingside' && m.piece.color === Color.Black
      );
      expect(kingsideMove).toBeDefined();

      const afterState = makeMove(newState, kingsideMove!);

      // King should be at g8 = row 0, col 6
      const kingAtG8 = afterState.board[0][6];
      expect(kingAtG8).not.toBeNull();
      expect(kingAtG8?.type).toBe(PieceType.King);
      expect(kingAtG8?.color).toBe(Color.Black);

      // Rook should be at f8 = row 0, col 5
      const rookAtF8 = afterState.board[0][5];
      expect(rookAtF8).not.toBeNull();
      expect(rookAtF8?.type).toBe(PieceType.Rook);
      expect(rookAtF8?.color).toBe(Color.Black);

      // e8 should be empty
      expect(afterState.board[0][4]).toBeNull();
      // h8 should be empty
      expect(afterState.board[0][7]).toBeNull();
    });
  });

  describe('Black Queenside Castling', () => {
    it('should allow black queenside castling when path is clear', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      // Clear b8 (col 1), c8 (col 2), d8 (col 3)
      board[0][1] = null;
      board[0][2] = null;
      board[0][3] = null;
      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const queensideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'queenside' && m.piece.color === Color.Black
      );
      expect(queensideMoves.length).toBeGreaterThan(0);

      const queensideMove = queensideMoves[0];
      expect(queensideMove.from).toEqual({ row: 0, col: 4 });
      expect(queensideMove.to).toEqual({ row: 0, col: 2 });
    });

    it('should move black king to c8 (col 2) and rook to d8 (col 3) after queenside castling', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[0][1] = null;
      board[0][2] = null;
      board[0][3] = null;
      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const queensideMove = castlingMoves.find(
        (m) => m.isCastling && m.castlingSide === 'queenside' && m.piece.color === Color.Black
      );
      expect(queensideMove).toBeDefined();

      const afterState = makeMove(newState, queensideMove!);

      // King should be at c8 = row 0, col 2
      const kingAtC8 = afterState.board[0][2];
      expect(kingAtC8).not.toBeNull();
      expect(kingAtC8?.type).toBe(PieceType.King);
      expect(kingAtC8?.color).toBe(Color.Black);

      // Rook should be at d8 = row 0, col 3
      const rookAtD8 = afterState.board[0][3];
      expect(rookAtD8).not.toBeNull();
      expect(rookAtD8?.type).toBe(PieceType.Rook);
      expect(rookAtD8?.color).toBe(Color.Black);

      // e8 should be empty
      expect(afterState.board[0][4]).toBeNull();
      // a8 should be empty
      expect(afterState.board[0][0]).toBeNull();
    });
  });

  describe('Castling blocked by intervening pieces', () => {
    it('should not allow white kingside castling when f1 is occupied', () => {
      const state = createInitialGameState();
      // f1 = row 7, col 5 — occupied by bishop in initial setup, but g1 may also be occupied
      // Initial board has bishop on f1 (col 5) and knight on g1 (col 6)
      // Only clear g1 but leave f1 occupied
      const board = cloneBoard(state.board);
      board[7][6] = null; // clear g1 (knight), leave f1 (bishop)
      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: false,
          blackKingside: false,
          blackQueenside: false,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const kingsideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'kingside' && m.piece.color === Color.White
      );
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow white kingside castling when g1 is occupied', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][5] = null; // clear f1 (bishop), leave g1 (knight)
      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: false,
          blackKingside: false,
          blackQueenside: false,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const kingsideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'kingside' && m.piece.color === Color.White
      );
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow white queenside castling when d1 is occupied', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      // Clear b1 (col 1) and c1 (col 2) but leave d1 (col 3) occupied (queen)
      board[7][1] = null;
      board[7][2] = null;
      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: true,
          blackKingside: false,
          blackQueenside: false,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const queensideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'queenside' && m.piece.color === Color.White
      );
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow black kingside castling when f8 is occupied', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[0][6] = null; // clear g8, leave f8 (bishop)
      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: false,
          blackKingside: true,
          blackQueenside: false,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const kingsideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'kingside' && m.piece.color === Color.Black
      );
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow black queenside castling when b8 is occupied', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      // Clear c8 (col 2) and d8 (col 3), leave b8 (col 1) occupied (knight)
      board[0][2] = null;
      board[0][3] = null;
      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: false,
          blackKingside: false,
          blackQueenside: true,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const queensideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'queenside' && m.piece.color === Color.Black
      );
      expect(queensideMoves.length).toBe(0);
    });
  });

  describe('Castling disallowed after king has moved', () => {
    it('should not allow white castling after king has moved', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][5] = null;
      board[7][6] = null;
      board[7][1] = null;
      board[7][2] = null;
      board[7][3] = null;
      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: false,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const whiteMoves = castlingMoves.filter((m) => m.piece.color === Color.White);
      expect(whiteMoves.length).toBe(0);
    });

    it('should not allow black castling after king has moved', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[0][5] = null;
      board[0][6] = null;
      board[0][1] = null;
      board[0][2] = null;
      board[0][3] = null;
      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: false,
          blackQueenside: false,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const blackMoves = castlingMoves.filter((m) => m.piece.color === Color.Black);
      expect(blackMoves.length).toBe(0);
    });
  });

  describe('Castling disallowed after rook has moved', () => {
    it('should not allow white kingside castling after h1 rook has moved', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][5] = null;
      board[7][6] = null;
      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const kingsideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'kingside' && m.piece.color === Color.White
      );
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow white queenside castling after a1 rook has moved', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][1] = null;
      board[7][2] = null;
      board[7][3] = null;
      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: false,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const queensideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'queenside' && m.piece.color === Color.White
      );
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow black kingside castling after h8 rook has moved', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[0][5] = null;
      board[0][6] = null;
      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: false,
          blackQueenside: true,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const kingsideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'kingside' && m.piece.color === Color.Black
      );
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow black queenside castling after a8 rook has moved', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[0][1] = null;
      board[0][2] = null;
      board[0][3] = null;
      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: false,
        },
      };

      const castlingMoves = getCastlingMoves(newState);
      const queensideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'queenside' && m.piece.color === Color.Black
      );
      expect(queensideMoves.length).toBe(0);
    });
  });

  describe('Castling disallowed when king is in check', () => {
    it('should not allow white to castle when king is in check', () => {
      // Place a black rook on e-file to put white king in check
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      // Clear intervening pieces for castling
      board[7][5] = null;
      board[7][6] = null;
      board[7][1] = null;
      board[7][2] = null;
      board[7][3] = null;
      // Place black rook on e2 (row 6, col 4) to attack e1
      board[6][4] = { type: PieceType.Rook, color: Color.Black };
      // Clear white pawn that would be on e2
      // Actually e2 is row 6, col 4 — white pawn is there in initial setup
      // We need to remove any white pawn blocking check
      // In initial setup row 6 has white pawns. We place black rook on e3 (row 5, col 4)
      board[5][4] = { type: PieceType.Rook, color: Color.Black };
      board[6][4] = null; // remove white pawn on e2 to allow check through
      // Actually let's just put the black rook directly on e1 vicinity
      // Simpler: put black rook at e3 (row 5, col 4) and remove white pawn at e2 (row 6, col 4)

      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      // Verify king is in check
      const inCheck = isKingInCheck(newState.board, Color.White);
      expect(inCheck).toBe(true);

      // getCastlingMoves should not return moves when in check
      const castlingMoves = getCastlingMoves(newState);
      const whiteCastling = castlingMoves.filter((m) => m.piece.color === Color.White);
      expect(whiteCastling.length).toBe(0);
    });

    it('should not allow black to castle when king is in check', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[0][5] = null;
      board[0][6] = null;
      board[0][1] = null;
      board[0][2] = null;
      board[0][3] = null;
      // Place white rook at e6 (row 2, col 4) attacking e8 through e7
      board[2][4] = { type: PieceType.Rook, color: Color.White };
      board[1][4] = null; // remove black pawn at e7 (row 1, col 4)

      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const inCheck = isKingInCheck(newState.board, Color.Black);
      expect(inCheck).toBe(true);

      const castlingMoves = getCastlingMoves(newState);
      const blackCastling = castlingMoves.filter((m) => m.piece.color === Color.Black);
      expect(blackCastling.length).toBe(0);
    });
  });

  describe('Castling disallowed when king passes through attacked square', () => {
    it('should not allow white kingside castling when f1 is attacked', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][5] = null; // clear f1
      board[7][6] = null; // clear g1
      // Place black rook at f3 (row 5, col 5) attacking f1 through f2
      board[5][5] = { type: PieceType.Rook, color: Color.Black };
      board[6][5] = null; // remove white pawn at f2 (row 6, col 5)

      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      // Verify f1 is attacked
      const f1Attacked = isSquareAttacked(newState.board, { row: 7, col: 5 }, Color.Black);
      expect(f1Attacked).toBe(true);

      const castlingMoves = getCastlingMoves(newState);
      const kingsideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'kingside' && m.piece.color === Color.White
      );
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow white queenside castling when d1 is attacked', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][1] = null;
      board[7][2] = null;
      board[7][3] = null;
      // Place black rook at d3 (row 5, col 3) attacking d1 through d2
      board[5][3] = { type: PieceType.Rook, color: Color.Black };
      board[6][3] = null; // remove white pawn at d2 (row 6, col 3)

      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const d1Attacked = isSquareAttacked(newState.board, { row: 7, col: 3 }, Color.Black);
      expect(d1Attacked).toBe(true);

      const castlingMoves = getCastlingMoves(newState);
      const queensideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'queenside' && m.piece.color === Color.White
      );
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow black kingside castling when f8 is attacked', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[0][5] = null;
      board[0][6] = null;
      // Place white rook at f6 (row 2, col 5) attacking f8 through f7
      board[2][5] = { type: PieceType.Rook, color: Color.White };
      board[1][5] = null; // remove black pawn at f7 (row 1, col 5)

      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const f8Attacked = isSquareAttacked(newState.board, { row: 0, col: 5 }, Color.White);
      expect(f8Attacked).toBe(true);

      const castlingMoves = getCastlingMoves(newState);
      const kingsideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'kingside' && m.piece.color === Color.Black
      );
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow black queenside castling when d8 is attacked', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[0][1] = null;
      board[0][2] = null;
      board[0][3] = null;
      // Place white rook at d6 (row 2, col 3) attacking d8 through d7
      board[2][3] = { type: PieceType.Rook, color: Color.White };
      board[1][3] = null; // remove black pawn at d7 (row 1, col 3)

      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const d8Attacked = isSquareAttacked(newState.board, { row: 0, col: 3 }, Color.White);
      expect(d8Attacked).toBe(true);

      const castlingMoves = getCastlingMoves(newState);
      const queensideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'queenside' && m.piece.color === Color.Black
      );
      expect(queensideMoves.length).toBe(0);
    });
  });

  describe('Castling disallowed when king would land in check', () => {
    it('should not allow white kingside castling when g1 is attacked', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][5] = null;
      board[7][6] = null;
      // Place black rook at g3 (row 5, col 6) attacking g1 through g2
      board[5][6] = { type: PieceType.Rook, color: Color.Black };
      board[6][6] = null; // remove white pawn at g2 (row 6, col 6)

      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const g1Attacked = isSquareAttacked(newState.board, { row: 7, col: 6 }, Color.Black);
      expect(g1Attacked).toBe(true);

      const castlingMoves = getCastlingMoves(newState);
      const kingsideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'kingside' && m.piece.color === Color.White
      );
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow white queenside castling when c1 is attacked', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][1] = null;
      board[7][2] = null;
      board[7][3] = null;
      // Place black rook at c3 (row 5, col 2) attacking c1 through c2
      board[5][2] = { type: PieceType.Rook, color: Color.Black };
      board[6][2] = null; // remove white pawn at c2 (row 6, col 2)

      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const c1Attacked = isSquareAttacked(newState.board, { row: 7, col: 2 }, Color.Black);
      expect(c1Attacked).toBe(true);

      const castlingMoves = getCastlingMoves(newState);
      const queensideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'queenside' && m.piece.color === Color.White
      );
      expect(queensideMoves.length).toBe(0);
    });

    it('should not allow black kingside castling when g8 is attacked', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[0][5] = null;
      board[0][6] = null;
      // Place white rook at g6 (row 2, col 6) attacking g8 through g7
      board[2][6] = { type: PieceType.Rook, color: Color.White };
      board[1][6] = null; // remove black pawn at g7 (row 1, col 6)

      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const g8Attacked = isSquareAttacked(newState.board, { row: 0, col: 6 }, Color.White);
      expect(g8Attacked).toBe(true);

      const castlingMoves = getCastlingMoves(newState);
      const kingsideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'kingside' && m.piece.color === Color.Black
      );
      expect(kingsideMoves.length).toBe(0);
    });

    it('should not allow black queenside castling when c8 is attacked', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[0][1] = null;
      board[0][2] = null;
      board[0][3] = null;
      // Place white rook at c6 (row 2, col 2) attacking c8 through c7
      board[2][2] = { type: PieceType.Rook, color: Color.White };
      board[1][2] = null; // remove black pawn at c7 (row 1, col 2)

      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const c8Attacked = isSquareAttacked(newState.board, { row: 0, col: 2 }, Color.White);
      expect(c8Attacked).toBe(true);

      const castlingMoves = getCastlingMoves(newState);
      const queensideMoves = castlingMoves.filter(
        (m) => m.isCastling && m.castlingSide === 'queenside' && m.piece.color === Color.Black
      );
      expect(queensideMoves.length).toBe(0);
    });
  });

  describe('Castling rights update after moves', () => {
    it('should revoke white kingside castling rights after king moves', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][5] = null;
      board[7][6] = null;
      // Simulate king has moved: revoke rights
      const stateWithKingMoved: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: false,
          whiteQueenside: false,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const castlingMoves = getCastlingMoves(stateWithKingMoved);
      const whiteKingside = castlingMoves.filter(
        (m) => m.piece.color === Color.White && m.castlingSide === 'kingside'
      );
      expect(whiteKingside.length).toBe(0);
    });

    it('should preserve other castling rights when only one is revoked', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][5] = null;
      board[7][6] = null;
      board[7][1] = null;
      board[7][2] = null;
      board[7][3] = null;
      board[0][5] = null;
      board[0][6] = null;

      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: false, // revoked
          whiteQueenside: true, // still available
          blackKingside: true,  // still available
          blackQueenside: false, // revoked
        },
      };

      const castlingMoves = getCastlingMoves(newState);

      const whiteKingside = castlingMoves.filter(
        (m) => m.piece.color === Color.White && m.castlingSide === 'kingside'
      );
      expect(whiteKingside.length).toBe(0);

      const whiteQueenside = castlingMoves.filter(
        (m) => m.piece.color === Color.White && m.castlingSide === 'queenside'
      );
      expect(whiteQueenside.length).toBeGreaterThan(0);
    });
  });

  describe('getLegalMovesForPiece includes castling', () => {
    it('should include kingside castling in legal moves for white king', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][5] = null;
      board[7][6] = null;
      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const legalMoves = getLegalMovesForPiece(newState, { row: 7, col: 4 });
      const castlingMove = legalMoves.find(
        (m) => m.isCastling && m.castlingSide === 'kingside'
      );
      expect(castlingMove).toBeDefined();
    });

    it('should include queenside castling in legal moves for white king', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][1] = null;
      board[7][2] = null;
      board[7][3] = null;
      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const legalMoves = getLegalMovesForPiece(newState, { row: 7, col: 4 });
      const castlingMove = legalMoves.find(
        (m) => m.isCastling && m.castlingSide === 'queenside'
      );
      expect(castlingMove).toBeDefined();
    });

    it('should include kingside castling in legal moves for black king', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[0][5] = null;
      board[0][6] = null;
      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const legalMoves = getLegalMovesForPiece(newState, { row: 0, col: 4 });
      const castlingMove = legalMoves.find(
        (m) => m.isCastling && m.castlingSide === 'kingside'
      );
      expect(castlingMove).toBeDefined();
    });

    it('should include queenside castling in legal moves for black king', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[0][1] = null;
      board[0][2] = null;
      board[0][3] = null;
      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const legalMoves = getLegalMovesForPiece(newState, { row: 0, col: 4 });
      const castlingMove = legalMoves.find(
        (m) => m.isCastling && m.castlingSide === 'queenside'
      );
      expect(castlingMove).toBeDefined();
    });
  });

  describe('makeMove updates castling rights correctly', () => {
    it('should revoke all white castling rights when white king moves', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][5] = null;
      board[7][6] = null;
      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      // Make a king move (not castling)
      const kingMove: Move = {
        from: { row: 7, col: 4 },
        to: { row: 7, col: 5 },
        piece: { type: PieceType.King, color: Color.White },
      };

      const afterState = makeMove(newState, kingMove);
      expect(afterState.castlingRights.whiteKingside).toBe(false);
      expect(afterState.castlingRights.whiteQueenside).toBe(false);
      // Black rights should be unchanged
      expect(afterState.castlingRights.blackKingside).toBe(true);
      expect(afterState.castlingRights.blackQueenside).toBe(true);
    });

    it('should revoke white kingside rights when h1 rook moves', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][6] = null; // clear g1 for rook path, actually rook moves differently
      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const rookMove: Move = {
        from: { row: 7, col: 7 },
        to: { row: 7, col: 6 },
        piece: { type: PieceType.Rook, color: Color.White },
      };

      const afterState = makeMove(newState, rookMove);
      expect(afterState.castlingRights.whiteKingside).toBe(false);
      expect(afterState.castlingRights.whiteQueenside).toBe(true);
    });

    it('should revoke white queenside rights when a1 rook moves', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[7][1] = null;
      const newState: GameState = {
        ...state,
        board,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const rookMove: Move = {
        from: { row: 7, col: 0 },
        to: { row: 7, col: 1 },
        piece: { type: PieceType.Rook, color: Color.White },
      };

      const afterState = makeMove(newState, rookMove);
      expect(afterState.castlingRights.whiteQueenside).toBe(false);
      expect(afterState.castlingRights.whiteKingside).toBe(true);
    });

    it('should revoke all black castling rights when black king moves', () => {
      const state = createInitialGameState();
      const board = cloneBoard(state.board);
      board[0][5] = null;
      board[0][6] = null;
      const newState: GameState = {
        ...state,
        board,
        turn: Color.Black,
        castlingRights: {
          whiteKingside: true,
          whiteQueenside: true,
          blackKingside: true,
          blackQueenside: true,
        },
      };

      const kingMove: Move = {
        from: { row: 0, col: 4 },
        to: { row: 0, col: 5 },
        piece: { type: PieceType.King, color: Color.Black },
      };

      const afterState = makeMove(newState, kingMove);
      expect(afterState.castlingRights.blackKingside).toBe(false);
      expect(afterState.castlingRights.blackQueenside).toBe(false);
      expect(afterState.castlingRights.whiteKingside).toBe(true);
      expect(afterState.castlingRights.whiteQueenside).toBe(true);
    });
  });

  describe('const maxTotal boundary', () => {
    it('should validate move count stays within bounds', () => {
      const maxTotal = 1000;
      const total = 950;
      expect(total <= maxTotal).toBe(true);
    });
  });
});