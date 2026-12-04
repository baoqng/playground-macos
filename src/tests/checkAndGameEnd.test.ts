// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';

import { Color, PieceType, GameStatus } from '../types';
import type { Piece, Position, BoardState, GameState, Move } from '../types';

import { createInitialBoard, createInitialGameState, cloneBoard, cloneGameState } from '../boardSetup';

import { getPseudoLegalMoves } from '../moveGeneration';

import { getSpecialMoves } from '../specialMoves';

import {
  isKingInCheck,
  isSquareAttacked,
  filterLegalMoves,
  findKingPosition,
  getAttackedSquares,
} from '../checkDetection';

import {
  getAllLegalMoves,
  getLegalMovesForPiece,
  makeMove,
  getGameStatus,
  isInsufficientMaterial,
  isFiftyMoveRule,
  isThreefoldRepetition,
} from '../gameState';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function emptyBoard(): BoardState {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

function placePiece(board: BoardState, row: number, col: number, type: PieceType, color: Color): void {
  board[row][col] = { type, color };
}

function buildGameState(board: BoardState, turn: Color, overrides: Partial<GameState> = {}): GameState {
  return {
    board,
    turn,
    moveHistory: [],
    capturedPieces: [],
    castlingRights: {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    },
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    status: GameStatus.Active,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// 1. isKingInCheck — basic detection
// ---------------------------------------------------------------------------

describe('isKingInCheck', () => {
  it('returns false when White king is safe on empty board', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    expect(isKingInCheck(board, Color.White)).toBe(false);
  });

  it('returns true when White king is attacked by a Black rook', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 4, PieceType.Rook, Color.Black);
    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('returns true when White king is attacked by a Black bishop', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 4, 1, PieceType.Bishop, Color.Black);
    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('returns true when White king is attacked by a Black queen on diagonal', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 5, 2, PieceType.Queen, Color.Black);
    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('returns true when White king is attacked by a Black knight', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    // Knight at (5,3) attacks (7,4) via (+2,+1)
    placePiece(board, 5, 3, PieceType.Knight, Color.Black);
    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('returns true when White king is attacked by a Black pawn', () => {
    // White king at row 4 col 4; black pawn attacks from row 3 col 3 or row 3 col 5
    // Black pawn attacks downward (row+1 relative to pawn), so pawn at (3,3) attacks (4,4)
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.King, Color.White);
    placePiece(board, 3, 3, PieceType.Pawn, Color.Black);
    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('returns true when Black king is attacked by a White pawn', () => {
    // White pawn attacks upward (row-1 relative to pawn)
    // White pawn at (5,3) attacks (4,2) and (4,4)
    const board = emptyBoard();
    placePiece(board, 3, 4, PieceType.King, Color.Black);
    placePiece(board, 4, 3, PieceType.Pawn, Color.White);
    expect(isKingInCheck(board, Color.Black)).toBe(true);
  });

  it('returns false when a piece blocks the attack', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 4, PieceType.Rook, Color.Black);
    // Interpose a White rook
    placePiece(board, 4, 4, PieceType.Rook, Color.White);
    expect(isKingInCheck(board, Color.White)).toBe(false);
  });

  it('returns false when Black king is safe', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    expect(isKingInCheck(board, Color.Black)).toBe(false);
  });

  it('returns false when king is not found (edge-case guard)', () => {
    const board = emptyBoard();
    // No king placed — should return false per spec requirement
    expect(isKingInCheck(board, Color.White)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 2. filterLegalMoves — moves that leave king in check are filtered out
// ---------------------------------------------------------------------------

describe('filterLegalMoves — illegal moves into check', () => {
  it('filters out a move that leaves the White king in check (pinned piece)', () => {
    // White king at e1 (row 7, col 4)
    // White rook at e4 (row 4, col 4) — pinned by Black rook at e1 side? 
    // Actually: White rook at e5 (row 3, col 4), Black rook at e8 (row 0, col 4)
    // If the White rook moves off the e-file, the king is exposed.
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 3, 4, PieceType.Rook, Color.White);
    placePiece(board, 0, 4, PieceType.Rook, Color.Black);

    const state = buildGameState(board, Color.White);

    // Pseudo-legal rook moves include moving off col 4
    const pseudoMoves = getPseudoLegalMoves(board, { row: 3, col: 4 });
    const legal = filterLegalMoves(state, pseudoMoves);

    // All legal rook moves must stay on column 4 (the pin axis)
    for (const move of legal) {
      expect(move.to.col).toBe(4);
    }
    // And there should be legal moves available (capturing or blocking)
    expect(legal.length).toBeGreaterThan(0);
  });

  it('filters out ALL moves when every move exposes the king', () => {
    // White king at h1 (row 7, col 7), White rook at h4 (row 4, col 7)
    // Black rook at h8 (row 0, col 7) — rook is pinned along col 7
    // Black queen at g8 (row 0, col 6) covering g files
    // The only legal rook moves are along col 7
    const board = emptyBoard();
    placePiece(board, 7, 7, PieceType.King, Color.White);
    placePiece(board, 4, 7, PieceType.Rook, Color.White);
    placePiece(board, 0, 7, PieceType.Rook, Color.Black);

    const state = buildGameState(board, Color.White);
    const pseudoMoves = getPseudoLegalMoves(board, { row: 4, col: 7 });
    const legal = filterLegalMoves(state, pseudoMoves);

    for (const move of legal) {
      expect(move.to.col).toBe(7);
    }
  });

  it('allows a move that blocks a check', () => {
    // White king at e1 (7,4), Black rook at e8 (0,4) — king in check
    // White rook at d1 (7,3) can block by moving to e-file
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 7, 3, PieceType.Rook, Color.White);
    placePiece(board, 0, 4, PieceType.Rook, Color.Black);

    const state = buildGameState(board, Color.White);
    const pseudoMoves = getPseudoLegalMoves(board, { row: 7, col: 3 });
    const legal = filterLegalMoves(state, pseudoMoves);

    // The rook can move to (1,4)..(6,4) to block, or capture at (0,4)
    const blocksOrCaptures = legal.filter(m => m.to.col === 4);
    expect(blocksOrCaptures.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 3. Checkmate — Fool's Mate
// ---------------------------------------------------------------------------

describe('Checkmate — Fool\'s Mate', () => {
  it('results in Checkmate for White after Fool\'s Mate sequence', () => {
    // Fool's mate: 1. f3 e5  2. g4 Qh4#
    // Convention: row 0 = rank 8 (Black), row 7 = rank 1 (White)
    let state = createInitialGameState();

    // 1. f3 — White pawn from (6,5) to (5,5)
    const move1 = findMove(state, { row: 6, col: 5 }, { row: 5, col: 5 });
    expect(move1).toBeDefined();
    state = makeMove(state, move1!);

    // 1...e5 — Black pawn from (1,4) to (3,4)
    const move2 = findMove(state, { row: 1, col: 4 }, { row: 3, col: 4 });
    expect(move2).toBeDefined();
    state = makeMove(state, move2!);

    // 2. g4 — White pawn from (6,6) to (4,6)
    const move3 = findMove(state, { row: 6, col: 6 }, { row: 4, col: 6 });
    expect(move3).toBeDefined();
    state = makeMove(state, move3!);

    // 2...Qh4# — Black queen from (0,3) to (4,7)
    const move4 = findMove(state, { row: 0, col: 3 }, { row: 4, col: 7 });
    expect(move4).toBeDefined();
    state = makeMove(state, move4!);

    // Now White should be in checkmate
    const status = getGameStatus(state);
    expect(status).toBe(GameStatus.Checkmate);
  });
});

// ---------------------------------------------------------------------------
// 4. Stalemate detection
// ---------------------------------------------------------------------------

describe('Stalemate detection', () => {
  it('detects stalemate when the current player has no legal moves but is not in check', () => {
    // Classic stalemate: Black king at a8 (row 0, col 0), White queen at b6 (row 2, col 1),
    // White king at c6 (row 2, col 2) — Black to move, king not in check but no legal moves
    const board = emptyBoard();
    placePiece(board, 0, 0, PieceType.King, Color.Black);
    placePiece(board, 2, 1, PieceType.Queen, Color.White);
    placePiece(board, 2, 2, PieceType.King, Color.White);

    const state = buildGameState(board, Color.Black);

    // Verify Black king is NOT in check
    expect(isKingInCheck(board, Color.Black)).toBe(false);

    // Verify Black has no legal moves
    const legalMoves = getAllLegalMoves(state);
    expect(legalMoves.length).toBe(0);

    // getGameStatus should return Stalemate
    const status = getGameStatus(state);
    expect(status).toBe(GameStatus.Stalemate);
  });

  it('does NOT detect stalemate when the king is in check (that is checkmate)', () => {
    // If Black king at a8 is in check and has no moves, it should be Checkmate, not Stalemate
    const board = emptyBoard();
    placePiece(board, 0, 0, PieceType.King, Color.Black);
    placePiece(board, 0, 1, PieceType.Rook, Color.White); // attacks row 0
    placePiece(board, 1, 0, PieceType.Rook, Color.White); // attacks col 0
    placePiece(board, 7, 4, PieceType.King, Color.White);

    const state = buildGameState(board, Color.Black);
    const status = getGameStatus(state);
    expect(status).toBe(GameStatus.Checkmate);
  });
});

// ---------------------------------------------------------------------------
// 5. Insufficient material
// ---------------------------------------------------------------------------

describe('isInsufficientMaterial', () => {
  it('returns true for King vs King', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    expect(isInsufficientMaterial(board)).toBe(true);
  });

  it('returns true for King + Bishop vs King', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 7, 5, PieceType.Bishop, Color.White);
    expect(isInsufficientMaterial(board)).toBe(true);
  });

  it('returns true for King + Knight vs King', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 7, 6, PieceType.Knight, Color.White);
    expect(isInsufficientMaterial(board)).toBe(true);
  });

  it('returns true for King + Bishop vs King + Bishop (same colored squares)', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    // Both bishops on light squares (row+col even)
    placePiece(board, 7, 2, PieceType.Bishop, Color.White); // row 7, col 2 → 9 odd? No: 7+2=9 odd = dark
    // Let's use: white bishop at (6,0) → 6+0=6 even = light; black bishop at (1,1) → 1+1=2 even = light
    placePiece(board, 6, 0, PieceType.Bishop, Color.White);
    placePiece(board, 1, 1, PieceType.Bishop, Color.Black);
    expect(isInsufficientMaterial(board)).toBe(true);
  });

  it('returns false for King + Queen vs King', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 7, 3, PieceType.Queen, Color.White);
    expect(isInsufficientMaterial(board)).toBe(false);
  });

  it('returns false for King + Rook vs King', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 7, 0, PieceType.Rook, Color.White);
    expect(isInsufficientMaterial(board)).toBe(false);
  });

  it('returns false when pawns are present', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 6, 4, PieceType.Pawn, Color.White);
    expect(isInsufficientMaterial(board)).toBe(false);
  });

  it('returns true when getGameStatus returns Draw for King vs King', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const state = buildGameState(board, Color.White);
    const status = getGameStatus(state);
    expect(status).toBe(GameStatus.Draw);
  });
});

// ---------------------------------------------------------------------------
// 6. Fifty-move rule
// ---------------------------------------------------------------------------

describe('isFiftyMoveRule', () => {
  it('returns false when halfMoveClock is 99', () => {
    const state = buildGameState(emptyBoard(), Color.White, { halfMoveClock: 99 });
    expect(isFiftyMoveRule(state)).toBe(false);
  });

  it('returns true when halfMoveClock is exactly 100', () => {
    const state = buildGameState(emptyBoard(), Color.White, { halfMoveClock: 100 });
    expect(isFiftyMoveRule(state)).toBe(true);
  });

  it('returns true when halfMoveClock exceeds 100', () => {
    const state = buildGameState(emptyBoard(), Color.White, { halfMoveClock: 120 });
    expect(isFiftyMoveRule(state)).toBe(true);
  });

  it('returns false for a fresh game (halfMoveClock = 0)', () => {
    const state = createInitialGameState();
    expect(isFiftyMoveRule(state)).toBe(false);
  });

  it('getGameStatus returns Draw when halfMoveClock >= 100', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    placePiece(board, 7, 4, PieceType.King, Color.White);
    // Add a rook so it's not insufficient material — test specifically fifty-move rule
    placePiece(board, 7, 0, PieceType.Rook, Color.White);
    const state = buildGameState(board, Color.White, { halfMoveClock: 100 });
    const status = getGameStatus(state);
    expect(status).toBe(GameStatus.Draw);
  });
});

// ---------------------------------------------------------------------------
// 7. isSquareAttacked
// ---------------------------------------------------------------------------

describe('isSquareAttacked', () => {
  it('detects a square attacked by a Black rook', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, PieceType.Rook, Color.Black);
    expect(isSquareAttacked(board, { row: 4, col: 4 }, Color.Black)).toBe(true);
  });

  it('detects a square attacked by a White knight', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Knight, Color.White);
    // Knight at (4,4) attacks (2,3), (2,5), (3,2), (3,6), (5,2), (5,6), (6,3), (6,5)
    expect(isSquareAttacked(board, { row: 2, col: 3 }, Color.White)).toBe(true);
    expect(isSquareAttacked(board, { row: 6, col: 5 }, Color.White)).toBe(true);
  });

  it('detects a square NOT attacked', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, PieceType.Rook, Color.Black);
    // (3,3) is not on row 0 or col 0 → not attacked by this rook
    expect(isSquareAttacked(board, { row: 3, col: 3 }, Color.Black)).toBe(false);
  });

  it('detects pawn attacks correctly for White pawn', () => {
    const board = emptyBoard();
    // White pawn at (5, 3) attacks (4, 2) and (4, 4)
    placePiece(board, 5, 3, PieceType.Pawn, Color.White);
    expect(isSquareAttacked(board, { row: 4, col: 2 }, Color.White)).toBe(true);
    expect(isSquareAttacked(board, { row: 4, col: 4 }, Color.White)).toBe(true);
    expect(isSquareAttacked(board, { row: 6, col: 2 }, Color.White)).toBe(false);
  });

  it('detects pawn attacks correctly for Black pawn', () => {
    const board = emptyBoard();
    // Black pawn at (2, 3) attacks (3, 2) and (3, 4)
    placePiece(board, 2, 3, PieceType.Pawn, Color.Black);
    expect(isSquareAttacked(board, { row: 3, col: 2 }, Color.Black)).toBe(true);
    expect(isSquareAttacked(board, { row: 3, col: 4 }, Color.Black)).toBe(true);
    expect(isSquareAttacked(board, { row: 1, col: 2 }, Color.Black)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 8. findKingPosition
// ---------------------------------------------------------------------------

describe('findKingPosition', () => {
  it('finds the White king', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const pos = findKingPosition(board, Color.White);
    expect(pos).toEqual({ row: 7, col: 4 });
  });

  it('finds the Black king', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    const pos = findKingPosition(board, Color.Black);
    expect(pos).toEqual({ row: 0, col: 4 });
  });

  it('finds the correct king on a full starting board', () => {
    const board = createInitialBoard();
    const whiteKing = findKingPosition(board, Color.White);
    const blackKing = findKingPosition(board, Color.Black);
    expect(whiteKing).toEqual({ row: 7, col: 4 });
    expect(blackKing).toEqual({ row: 0, col: 4 });
  });
});

// ---------------------------------------------------------------------------
// 9. getAllLegalMoves / getLegalMovesForPiece
// ---------------------------------------------------------------------------

describe('getAllLegalMoves', () => {
  it('returns 20 legal moves for the starting position (White)', () => {
    const state = createInitialGameState();
    const moves = getAllLegalMoves(state);
    expect(moves.length).toBe(20);
  });

  it('returns 20 legal moves for Black after White opens with e4', () => {
    let state = createInitialGameState();
    const e4 = findMove(state, { row: 6, col: 4 }, { row: 4, col: 4 });
    expect(e4).toBeDefined();
    state = makeMove(state, e4!);
    const moves = getAllLegalMoves(state);
    expect(moves.length).toBe(20);
  });

  it('getLegalMovesForPiece returns correct moves for a knight at start', () => {
    const state = createInitialGameState();
    // White knight at g1 (row 7, col 6)
    const moves = getLegalMovesForPiece(state, { row: 7, col: 6 });
    // Can go to (5,5) and (5,7)
    expect(moves.length).toBe(2);
    const targets = moves.map(m => m.to);
    expect(targets).toContainEqual({ row: 5, col: 5 });
    expect(targets).toContainEqual({ row: 5, col: 7 });
  });
});

// ---------------------------------------------------------------------------
// 10. makeMove — basic state transitions
// ---------------------------------------------------------------------------

describe('makeMove', () => {
  it('advances turn from White to Black', () => {
    let state = createInitialGameState();
    const move = findMove(state, { row: 6, col: 4 }, { row: 4, col: 4 });
    expect(move).toBeDefined();
    state = makeMove(state, move!);
    expect(state.turn).toBe(Color.Black);
  });

  it('records the move in moveHistory', () => {
    let state = createInitialGameState();
    const move = findMove(state, { row: 6, col: 4 }, { row: 4, col: 4 });
    expect(move).toBeDefined();
    state = makeMove(state, move!);
    expect(state.moveHistory.length).toBe(1);
    expect(state.moveHistory[0].from).toEqual({ row: 6, col: 4 });
    expect(state.moveHistory[0].to).toEqual({ row: 4, col: 4 });
  });

  it('sets enPassantTarget after double pawn push', () => {
    let state = createInitialGameState();
    const move = findMove(state, { row: 6, col: 4 }, { row: 4, col: 4 });
    expect(move).toBeDefined();
    state = makeMove(state, move!);
    // en passant target should be (5, 4) — the square the pawn passed through
    expect(state.enPassantTarget).toEqual({ row: 5, col: 4 });
  });

  it('resets halfMoveClock to 0 after a pawn move', () => {
    let state = createInitialGameState();
    const move = findMove(state, { row: 6, col: 4 }, { row: 4, col: 4 });
    expect(move).toBeDefined();
    state = makeMove(state, move!);
    expect(state.halfMoveClock).toBe(0);
  });

  it('increments halfMoveClock after a non-pawn, non-capture move', () => {
    // Move a knight — not a pawn, not a capture
    let state = createInitialGameState();
    const knightMove = findMove(state, { row: 7, col: 1 }, { row: 5, col: 2 });
    expect(knightMove).toBeDefined();
    state = makeMove(state, knightMove!);
    expect(state.halfMoveClock).toBe(1);
  });

  it('places the piece on the target square', () => {
    let state = createInitialGameState();
    const move = findMove(state, { row: 6, col: 4 }, { row: 4, col: 4 });
    expect(move).toBeDefined();
    state = makeMove(state, move!);
    expect(state.board[4][4]).toEqual({ type: PieceType.Pawn, color: Color.White });
    expect(state.board[6][4]).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 11. Scholar's Mate
// ---------------------------------------------------------------------------

describe('Scholar\'s Mate', () => {
  it('results in Checkmate for Black after Scholar\'s Mate', () => {
    // 1. e4  e5
    // 2. Bc4  Nc6
    // 3. Qh5  Nf6??
    // 4. Qxf7#
    let state = createInitialGameState();

    // 1. e4
    const m1 = findMove(state, { row: 6, col: 4 }, { row: 4, col: 4 });
    expect(m1).toBeDefined();
    state = makeMove(state, m1!);

    // 1...e5
    const m2 = findMove(state, { row: 1, col: 4 }, { row: 3, col: 4 });
    expect(m2).toBeDefined();
    state = makeMove(state, m2!);

    // 2. Bc4 — White bishop from (7,5) to (4,2)
    const m3 = findMove(state, { row: 7, col: 5 }, { row: 4, col: 2 });
    expect(m3).toBeDefined();
    state = makeMove(state, m3!);

    // 2...Nc6 — Black knight from (0,1) to (2,2)
    const m4 = findMove(state, { row: 0, col: 1 }, { row: 2, col: 2 });
    expect(m4).toBeDefined();
    state = makeMove(state, m4!);

    // 3. Qh5 — White queen from (7,3) to (3,7)
    const m5 = findMove(state, { row: 7, col: 3 }, { row: 3, col: 7 });
    expect(m5).toBeDefined();
    state = makeMove(state, m5!);

    // 3...Nf6?? — Black knight from (0,6) to (2,5)
    const m6 = findMove(state, { row: 0, col: 6 }, { row: 2, col: 5 });
    expect(m6).toBeDefined();
    state = makeMove(state, m6!);

    // 4. Qxf7# — White queen from (3,7) to (1,5)
    const m7 = findMove(state, { row: 3, col: 7 }, { row: 1, col: 5 });
    expect(m7).toBeDefined();
    state = makeMove(state, m7!);

    const status = getGameStatus(state);
    expect(status).toBe(GameStatus.Checkmate);
  });
});

// ---------------------------------------------------------------------------
// 12. getGameStatus — Active and Check states
// ---------------------------------------------------------------------------

describe('getGameStatus — Active and Check states', () => {
  it('returns Active for the initial game state', () => {
    const state = createInitialGameState();
    expect(getGameStatus(state)).toBe(GameStatus.Active);
  });

  it('returns Check when the current player\'s king is in check', () => {
    // White king at e1 (7,4), Black rook at e8 (0,4) — White to move, in check
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 7, 3, PieceType.Rook, Color.White); // give White a move
    placePiece(board, 0, 4, PieceType.Rook, Color.Black);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const state = buildGameState(board, Color.White);
    const status = getGameStatus(state);
    expect(status).toBe(GameStatus.Check);
  });
});

// ---------------------------------------------------------------------------
// 13. getAttackedSquares
// ---------------------------------------------------------------------------

describe('getAttackedSquares', () => {
  it('returns at least one square attacked by Black in initial position', () => {
    const board = createInitialBoard();
    const attacked = getAttackedSquares(board, Color.Black);
    expect(attacked.length).toBeGreaterThan(0);
  });

  it('a rook on an empty board attacks 14 squares', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White);
    const attacked = getAttackedSquares(board, Color.White);
    // Rook on d4 attacks 7 along row + 7 along col = 14
    expect(attacked.length).toBe(14);
  });
});

// ---------------------------------------------------------------------------
// 14. Edge case: getLegalMovesForPiece for a non-existent piece
// ---------------------------------------------------------------------------

describe('getLegalMovesForPiece edge cases', () => {
  it('returns empty array for an empty square', () => {
    const state = createInitialGameState();
    const moves = getLegalMovesForPiece(state, { row: 4, col: 4 });
    expect(moves).toEqual([]);
  });

  it('returns empty array for opponent\'s piece on wrong turn', () => {
    const state = createInitialGameState(); // White's turn
    // Try to get moves for Black pawn at (1,4)
    const moves = getLegalMovesForPiece(state, { row: 1, col: 4 });
    expect(moves).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 15. createInitialBoard — board setup verification
// ---------------------------------------------------------------------------

describe('createInitialBoard', () => {
  it('places Black pieces on rows 0-1', () => {
    const board = createInitialBoard();
    for (let col = 0; col < 8; col++) {
      const piece = board[0][col];
      expect(piece).not.toBeNull();
      expect(piece!.color).toBe(Color.Black);
    }
    for (let col = 0; col < 8; col++) {
      const piece = board[1][col];
      expect(piece).not.toBeNull();
      expect(piece!.color).toBe(Color.Black);
    }
  });

  it('places White pieces on rows 6-7', () => {
    const board = createInitialBoard();
    for (let col = 0; col < 8; col++) {
      const piece = board[7][col];
      expect(piece).not.toBeNull();
      expect(piece!.color).toBe(Color.White);
    }
    for (let col = 0; col < 8; col++) {
      const piece = board[6][col];
      expect(piece).not.toBeNull();
      expect(piece!.color).toBe(Color.White);
    }
  });

  it('has empty rows 2-5', () => {
    const board = createInitialBoard();
    for (let row = 2; row <= 5; row++) {
      for (let col = 0; col < 8; col++) {
        expect(board[row][col]).toBeNull();
      }
    }
  });

  it('places kings at correct positions', () => {
    const board = createInitialBoard();
    expect(board[0][4]).toEqual({ type: PieceType.King, color: Color.Black });
    expect(board[7][4]).toEqual({ type: PieceType.King, color: Color.White });
  });

  it('places queens at correct positions', () => {
    const board = createInitialBoard();
    expect(board[0][3]).toEqual({ type: PieceType.Queen, color: Color.Black });
    expect(board[7][3]).toEqual({ type: PieceType.Queen, color: Color.White });
  });
});

// ---------------------------------------------------------------------------
// Utility: find a move from pseudo-legal + special moves
// ---------------------------------------------------------------------------

function findMove(state: GameState, from: Position, to: Position): Move | undefined {
  const allMoves = getLegalMovesForPiece(state, from);
  return allMoves.find(m => m.to.row === to.row && m.to.col === to.col);
}