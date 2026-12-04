// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { Color, PieceType } from '../types';
import type { Piece, Position, GameState } from '../types';
import { createInitialBoard, createInitialGameState } from '../boardSetup';
import { getPseudoLegalMoves } from '../moveGeneration';

// CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)

describe('Board Setup', () => {
  it('creates a board with 8 rows and 8 columns', () => {
    const board = createInitialBoard();
    expect(board).toHaveLength(8);
    board.forEach((row) => {
      expect(row).toHaveLength(8);
    });
  });

  it('places exactly 32 pieces on the initial board', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] !== null) count++;
      }
    }
    expect(count).toBe(32);
  });

  it('places 16 white pieces and 16 black pieces', () => {
    const board = createInitialBoard();
    let white = 0;
    let black = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (piece !== null) {
          if (piece.color === Color.White) white++;
          else black++;
        }
      }
    }
    expect(white).toBe(16);
    expect(black).toBe(16);
  });

  it('places black back rank pieces in row 0', () => {
    const board = createInitialBoard();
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
    for (let c = 0; c < 8; c++) {
      const piece = board[0][c];
      expect(piece).not.toBeNull();
      expect(piece!.color).toBe(Color.Black);
      expect(piece!.type).toBe(expectedTypes[c]);
    }
  });

  it('places black pawns in row 1', () => {
    const board = createInitialBoard();
    for (let c = 0; c < 8; c++) {
      const piece = board[1][c];
      expect(piece).not.toBeNull();
      expect(piece!.color).toBe(Color.Black);
      expect(piece!.type).toBe(PieceType.Pawn);
    }
  });

  it('places white pawns in row 6', () => {
    const board = createInitialBoard();
    for (let c = 0; c < 8; c++) {
      const piece = board[6][c];
      expect(piece).not.toBeNull();
      expect(piece!.color).toBe(Color.White);
      expect(piece!.type).toBe(PieceType.Pawn);
    }
  });

  it('places white back rank pieces in row 7', () => {
    const board = createInitialBoard();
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
    for (let c = 0; c < 8; c++) {
      const piece = board[7][c];
      expect(piece).not.toBeNull();
      expect(piece!.color).toBe(Color.White);
      expect(piece!.type).toBe(expectedTypes[c]);
    }
  });

  it('leaves rows 2-5 empty', () => {
    const board = createInitialBoard();
    for (let r = 2; r <= 5; r++) {
      for (let c = 0; c < 8; c++) {
        expect(board[r][c]).toBeNull();
      }
    }
  });

  it('places black king at row 0, col 4', () => {
    const board = createInitialBoard();
    const piece = board[0][4];
    expect(piece).not.toBeNull();
    expect(piece!.type).toBe(PieceType.King);
    expect(piece!.color).toBe(Color.Black);
  });

  it('places white king at row 7, col 4', () => {
    const board = createInitialBoard();
    const piece = board[7][4];
    expect(piece).not.toBeNull();
    expect(piece!.type).toBe(PieceType.King);
    expect(piece!.color).toBe(Color.White);
  });

  it('places black queen at row 0, col 3', () => {
    const board = createInitialBoard();
    const piece = board[0][3];
    expect(piece).not.toBeNull();
    expect(piece!.type).toBe(PieceType.Queen);
    expect(piece!.color).toBe(Color.Black);
  });

  it('places white queen at row 7, col 3', () => {
    const board = createInitialBoard();
    const piece = board[7][3];
    expect(piece).not.toBeNull();
    expect(piece!.type).toBe(PieceType.Queen);
    expect(piece!.color).toBe(Color.White);
  });

  it('createInitialGameState returns correct initial turn (White)', () => {
    const state = createInitialGameState();
    expect(state.turn).toBe(Color.White);
  });

  it('createInitialGameState has all castling rights enabled', () => {
    const state = createInitialGameState();
    expect(state.castlingRights.whiteKingside).toBe(true);
    expect(state.castlingRights.whiteQueenside).toBe(true);
    expect(state.castlingRights.blackKingside).toBe(true);
    expect(state.castlingRights.blackQueenside).toBe(true);
  });

  it('createInitialGameState has null enPassantTarget', () => {
    const state = createInitialGameState();
    expect(state.enPassantTarget).toBeNull();
  });

  it('createInitialGameState has empty moveHistory', () => {
    const state = createInitialGameState();
    expect(state.moveHistory).toHaveLength(0);
  });
});

// Helper: build a minimal GameState with a custom board
function makeState(
  board: (Piece | null)[][],
  turn: Color = Color.White,
  enPassantTarget: Position | null = null
): GameState {
  return {
    board,
    turn,
    castlingRights: {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    },
    enPassantTarget,
    moveHistory: [],
    status: import('../types').then(() => 'Normal') as unknown as import('../types').GameStatus,
  };
}

// Helper: build an empty 8x8 board
function emptyBoard(): (Piece | null)[][] {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

function placePiece(
  board: (Piece | null)[][],
  row: number,
  col: number,
  type: PieceType,
  color: Color
): void {
  board[row][col] = { type, color };
}

function toSet(moves: import('../types').Move[]): string[] {
  return moves.map((m) => `${m.to.row},${m.to.col}`).sort();
}

describe('Pawn Move Generation', () => {
  it('white pawn at start row (row 6) can move one or two squares forward', () => {
    const board = emptyBoard();
    placePiece(board, 6, 4, PieceType.Pawn, Color.White);
    // Also need a white king to avoid king-not-found issues in some implementations
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 6, col: 4 });
    const destinations = toSet(moves);
    expect(destinations).toContain('5,4');
    expect(destinations).toContain('4,4');
  });

  it('white pawn not on start row can only move one square forward', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Pawn, Color.White);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    const destinations = toSet(moves);
    expect(destinations).toContain('3,4');
    expect(destinations).not.toContain('2,4');
  });

  it('white pawn is blocked by a piece directly in front', () => {
    const board = emptyBoard();
    placePiece(board, 6, 4, PieceType.Pawn, Color.White);
    placePiece(board, 5, 4, PieceType.Pawn, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 6, col: 4 });
    const destinations = toSet(moves);
    expect(destinations).not.toContain('5,4');
    expect(destinations).not.toContain('4,4');
  });

  it('white pawn can capture diagonally', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Pawn, Color.White);
    placePiece(board, 3, 3, PieceType.Pawn, Color.Black);
    placePiece(board, 3, 5, PieceType.Pawn, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    const destinations = toSet(moves);
    expect(destinations).toContain('3,3');
    expect(destinations).toContain('3,5');
  });

  it('white pawn cannot capture its own pieces diagonally', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Pawn, Color.White);
    placePiece(board, 3, 3, PieceType.Pawn, Color.White);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    const destinations = toSet(moves);
    expect(destinations).not.toContain('3,3');
  });

  it('black pawn at start row (row 1) can move one or two squares forward (downward)', () => {
    const board = emptyBoard();
    placePiece(board, 1, 4, PieceType.Pawn, Color.Black);
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    const state: GameState = {
      board,
      turn: Color.Black,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 1, col: 4 });
    const destinations = toSet(moves);
    expect(destinations).toContain('2,4');
    expect(destinations).toContain('3,4');
  });

  it('black pawn can capture diagonally downward', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Pawn, Color.Black);
    placePiece(board, 5, 3, PieceType.Pawn, Color.White);
    placePiece(board, 5, 5, PieceType.Pawn, Color.White);
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    const state: GameState = {
      board,
      turn: Color.Black,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    const destinations = toSet(moves);
    expect(destinations).toContain('5,3');
    expect(destinations).toContain('5,5');
  });

  it('white pawn en passant capture to the left', () => {
    const board = emptyBoard();
    placePiece(board, 3, 4, PieceType.Pawn, Color.White);
    placePiece(board, 3, 3, PieceType.Pawn, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    // en passant target: the square the black pawn passed through
    const enPassantTarget: Position = { row: 2, col: 3 };
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 3, col: 4 });
    const epMoves = moves.filter((m) => m.isEnPassant);
    expect(epMoves.length).toBeGreaterThan(0);
    expect(epMoves.some((m) => m.to.row === 2 && m.to.col === 3)).toBe(true);
  });

  it('white pawn en passant capture to the right', () => {
    const board = emptyBoard();
    placePiece(board, 3, 4, PieceType.Pawn, Color.White);
    placePiece(board, 3, 5, PieceType.Pawn, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const enPassantTarget: Position = { row: 2, col: 5 };
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 3, col: 4 });
    const epMoves = moves.filter((m) => m.isEnPassant);
    expect(epMoves.some((m) => m.to.row === 2 && m.to.col === 5)).toBe(true);
  });

  it('white pawn promotion: generates promotion move when reaching row 0', () => {
    const board = emptyBoard();
    placePiece(board, 1, 4, PieceType.Pawn, Color.White);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 1, col: 4 });
    expect(moves.length).toBeGreaterThan(0);
    // Should have at least one promotion move to row 0
    const promoMoves = moves.filter((m) => m.to.row === 0 && m.promotion !== undefined);
    expect(promoMoves.length).toBeGreaterThan(0);
  });
});

describe('Knight Move Generation', () => {
  it('knight in the center has 8 possible moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Knight, Color.White);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    expect(moves).toHaveLength(8);
  });

  it('knight in the corner has 2 possible moves', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, PieceType.Knight, Color.Black);
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    const state: GameState = {
      board,
      turn: Color.Black,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 0, col: 0 });
    expect(moves).toHaveLength(2);
  });

  it('knight generates correct L-shape destinations from center', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Knight, Color.White);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackSquareside: false } as import('../types').CastlingRights,
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    const destinations = toSet(moves);
    const expected = [
      '2,3', '2,5',
      '3,2', '3,6',
      '5,2', '5,6',
      '6,3', '6,5',
    ].sort();
    expect(destinations).toEqual(expected);
  });

  it('knight cannot move to a square occupied by its own piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Knight, Color.White);
    placePiece(board, 2, 3, PieceType.Pawn, Color.White);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    const destinations = toSet(moves);
    expect(destinations).not.toContain('2,3');
  });

  it('knight can capture an enemy piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Knight, Color.White);
    placePiece(board, 2, 3, PieceType.Pawn, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    const destinations = toSet(moves);
    expect(destinations).toContain('2,3');
  });
});

describe('Bishop Move Generation', () => {
  it('bishop in center of empty board has 13 diagonal moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Bishop, Color.White);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    expect(moves).toHaveLength(13);
  });

  it('bishop is blocked by own piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Bishop, Color.White);
    placePiece(board, 2, 2, PieceType.Pawn, Color.White);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    const destinations = toSet(moves);
    expect(destinations).not.toContain('2,2');
    expect(destinations).not.toContain('1,1');
    expect(destinations).not.toContain('0,0');
  });

  it('bishop can capture an enemy piece and cannot go further', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Bishop, Color.White);
    placePiece(board, 2, 2, PieceType.Pawn, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    const destinations = toSet(moves);
    expect(destinations).toContain('2,2');
    expect(destinations).not.toContain('1,1');
  });

  it('bishop only moves diagonally, never horizontally or vertically', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Bishop, Color.White);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    for (const move of moves) {
      const dRow = Math.abs(move.to.row - 4);
      const dCol = Math.abs(move.to.col - 4);
      expect(dRow).toBe(dCol);
      expect(dRow).toBeGreaterThan(0);
    }
  });
});

describe('Rook Move Generation', () => {
  it('rook in center of empty board has 14 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    expect(moves).toHaveLength(14);
  });

  it('rook is blocked by own piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White);
    placePiece(board, 4, 6, PieceType.Pawn, Color.White);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    const destinations = toSet(moves);
    expect(destinations).not.toContain('4,6');
    expect(destinations).not.toContain('4,7');
  });

  it('rook can capture enemy piece and cannot go further', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White);
    placePiece(board, 4, 6, PieceType.Pawn, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    const destinations = toSet(moves);
    expect(destinations).toContain('4,6');
    expect(destinations).not.toContain('4,7');
  });

  it('rook only moves horizontally or vertically', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    for (const move of moves) {
      const dRow = Math.abs(move.to.row - 4);
      const dCol = Math.abs(move.to.col - 4);
      expect(dRow === 0 || dCol === 0).toBe(true);
      expect(dRow + dCol).toBeGreaterThan(0);
    }
  });
});

describe('Queen Move Generation', () => {
  it('queen in center of empty board has 27 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Queen, Color.White);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    expect(moves).toHaveLength(27);
  });

  it('queen moves both diagonally and straight', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Queen, Color.White);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    const destinations = toSet(moves);
    // Diagonal
    expect(destinations).toContain('0,0');
    expect(destinations).toContain('7,7');
    // Straight
    expect(destinations).toContain('0,4');
    expect(destinations).toContain('4,0');
  });

  it('queen is blocked by own pieces', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Queen, Color.White);
    placePiece(board, 4, 6, PieceType.Pawn, Color.White);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    const destinations = toSet(moves);
    expect(destinations).not.toContain('4,6');
    expect(destinations).not.toContain('4,7');
  });
});

describe('King Move Generation', () => {
  it('king in center of empty board has up to 8 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    // King may have up to 8 moves (excluding castling since rights are disabled here)
    // Some implementations also filter out moves into check; on empty board all 8 are safe
    expect(moves.length).toBeGreaterThanOrEqual(8);
  });

  it('king in corner has limited moves', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, PieceType.King, Color.Black);
    const state: GameState = {
      board,
      turn: Color.Black,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 0, col: 0 });
    expect(moves.length).toBeGreaterThanOrEqual(3);
    expect(moves.length).toBeLessThanOrEqual(5);
  });

  it('king cannot move to a square occupied by own piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.King, Color.White);
    placePiece(board, 3, 4, PieceType.Pawn, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    const destinations = toSet(moves);
    expect(destinations).not.toContain('3,4');
  });

  it('king can capture enemy piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.King, Color.White);
    placePiece(board, 3, 4, PieceType.Pawn, Color.Black);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    const destinations = toSet(moves);
    expect(destinations).toContain('3,4');
  });

  it('king moves only one step at a time', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White,
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    for (const move of moves) {
      if (move.isCastling) continue;
      const dRow = Math.abs(move.to.row - 4);
      const dCol = Math.abs(move.to.col - 4);
      expect(dRow).toBeLessThanOrEqual(1);
      expect(dCol).toBeLessThanOrEqual(1);
      expect(dRow + dCol).toBeGreaterThan(0);
    }
  });
});

describe('Move generation: color guard', () => {
  it('returns no moves for a piece of the wrong turn color', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Pawn, Color.Black);
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state: GameState = {
      board,
      turn: Color.White, // it's White's turn
      castlingRights: { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      enPassantTarget: null,
      moveHistory: [],
      status: 'Normal' as import('../types').GameStatus,
    };
    // Trying to get moves for Black pawn when it's White's turn
    const moves = getPseudoLegalMoves(state, { row: 4, col: 4 });
    expect(moves).toHaveLength(0);
  });
});

describe('Initial game state move generation', () => {
  it('white pawn at e2 (row 6, col 4) has two moves in initial state', () => {
    const state = createInitialGameState();
    const moves = getPseudoLegalMoves(state, { row: 6, col: 4 });
    expect(moves.length).toBeGreaterThanOrEqual(2);
    const destinations = toSet(moves);
    expect(destinations).toContain('5,4');
    expect(destinations).toContain('4,4');
  });

  it('white knight at b1 (row 7, col 1) has two moves in initial state', () => {
    const state = createInitialGameState();
    const moves = getPseudoLegalMoves(state, { row: 7, col: 1 });
    expect(moves).toHaveLength(2);
    const destinations = toSet(moves);
    expect(destinations).toContain('5,0');
    expect(destinations).toContain('5,2');
  });

  it('white knight at g1 (row 7, col 6) has two moves in initial state', () => {
    const state = createInitialGameState();
    const moves = getPseudoLegalMoves(state, { row: 7, col: 6 });
    expect(moves).toHaveLength(2);
    const destinations = toSet(moves);
    expect(destinations).toContain('5,5');
    expect(destinations).toContain('5,7');
  });

  it('white bishop at c1 (row 7, col 2) has no moves in initial state (blocked by pawns)', () => {
    const state = createInitialGameState();
    const moves = getPseudoLegalMoves(state, { row: 7, col: 2 });
    expect(moves).toHaveLength(0);
  });

  it('white rook at a1 (row 7, col 0) has no moves in initial state (blocked)', () => {
    const state = createInitialGameState();
    const moves = getPseudoLegalMoves(state, { row: 7, col: 0 });
    expect(moves).toHaveLength(0);
  });

  it('white queen at d1 (row 7, col 3) has no moves in initial state (blocked)', () => {
    const state = createInitialGameState();
    const moves = getPseudoLegalMoves(state, { row: 7, col: 3 });
    expect(moves).toHaveLength(0);
  });

  it('white king at e1 (row 7, col 4) has no moves in initial state (blocked)', () => {
    const state = createInitialGameState();
    const moves = getPseudoLegalMoves(state, { row: 7, col: 4 });
    expect(moves).toHaveLength(0);
  });
});