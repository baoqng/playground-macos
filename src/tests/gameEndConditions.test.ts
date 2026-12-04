// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { Color, PieceType, GameStatus } from '../types';
import type { Board, GameState, Move, Position } from '../types';
import { createInitialBoard, createInitialGameState } from '../boardSetup';
import { applyMove } from '../moveApplication';
import { isKingInCheck, getLegalMoves, getAllLegalMoves, evaluateGameStatus } from '../checkDetection';

// Helper: create an empty 8x8 board
function emptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

// Helper: create a minimal GameState for testing
function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    board: emptyBoard(),
    turn: Color.White,
    castlingRights: {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    },
    enPassantTarget: null,
    moveHistory: [],
    status: GameStatus.Normal,
    ...overrides,
  };
}

// ─── isKingInCheck ───────────────────────────────────────────────────────────

describe('isKingInCheck', () => {
  it('returns false for the initial board position (White)', () => {
    const board = createInitialBoard();
    expect(isKingInCheck(board, Color.White)).toBe(false);
  });

  it('returns false for the initial board position (Black)', () => {
    const board = createInitialBoard();
    expect(isKingInCheck(board, Color.Black)).toBe(false);
  });

  it('detects white king in check from a black rook', () => {
    const board = emptyBoard();
    // White king at e1 (row 7, col 4)
    board[7][4] = { type: PieceType.King, color: Color.White };
    // Black rook at e8 (row 0, col 4) — attacks along column 4
    board[0][4] = { type: PieceType.Rook, color: Color.Black };
    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('does not flag check when rook is blocked', () => {
    const board = emptyBoard();
    board[7][4] = { type: PieceType.King, color: Color.White };
    board[0][4] = { type: PieceType.Rook, color: Color.Black };
    // Blocking pawn
    board[3][4] = { type: PieceType.Pawn, color: Color.White };
    expect(isKingInCheck(board, Color.White)).toBe(false);
  });

  it('detects white king in check from a black bishop', () => {
    const board = emptyBoard();
    board[7][4] = { type: PieceType.King, color: Color.White };
    // Black bishop on a diagonal
    board[4][1] = { type: PieceType.Bishop, color: Color.Black };
    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('detects white king in check from a black queen (rank)', () => {
    const board = emptyBoard();
    board[7][4] = { type: PieceType.King, color: Color.White };
    board[7][0] = { type: PieceType.Queen, color: Color.Black };
    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('detects white king in check from a black knight', () => {
    const board = emptyBoard();
    board[7][4] = { type: PieceType.King, color: Color.White };
    // Knight at f5 (row 5, col 5) — attacks e7? No: knight at row5,col5 attacks row7,col4 (Δrow=2,Δcol=1) ✓
    board[5][5] = { type: PieceType.Knight, color: Color.Black };
    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('detects white king in check from a black pawn', () => {
    const board = emptyBoard();
    // White king at e4 (row 4, col 4)
    board[4][4] = { type: PieceType.King, color: Color.White };
    // Black pawn attacks diagonally downward (row+1 relative to pawn = row 4)
    // Black pawn at d3 (row 3, col 3) attacks row 4, col 4 ✓
    board[3][3] = { type: PieceType.Pawn, color: Color.Black };
    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('detects black king in check from a white pawn', () => {
    const board = emptyBoard();
    // Black king at e5 (row 3, col 4)
    board[3][4] = { type: PieceType.King, color: Color.Black };
    // White pawn attacks diagonally upward; white pawn at d6 (row 4, col 3) attacks row 3, col 4 ✓
    board[4][3] = { type: PieceType.Pawn, color: Color.White };
    expect(isKingInCheck(board, Color.Black)).toBe(true);
  });

  it('returns false when black king is not under attack', () => {
    const board = emptyBoard();
    board[0][4] = { type: PieceType.King, color: Color.Black };
    board[7][4] = { type: PieceType.King, color: Color.White };
    expect(isKingInCheck(board, Color.Black)).toBe(false);
  });

  it('returns false when king is not present on board', () => {
    const board = emptyBoard();
    // Per contract: return false when king not found after simulated move
    expect(isKingInCheck(board, Color.White)).toBe(false);
  });

  it('detects check from adjacent enemy king', () => {
    const board = emptyBoard();
    board[4][4] = { type: PieceType.King, color: Color.White };
    board[4][5] = { type: PieceType.King, color: Color.Black };
    expect(isKingInCheck(board, Color.White)).toBe(true);
  });
});

// ─── evaluateGameStatus — Check ───────────────────────────────────────────────

describe('evaluateGameStatus — Check', () => {
  it('returns Check when the current player king is in check but has legal moves', () => {
    // White king at e1 (row 7, col 4), black rook at e8 (row 0, col 4)
    // White can move king sideways
    const board = emptyBoard();
    board[7][4] = { type: PieceType.King, color: Color.White };
    board[0][4] = { type: PieceType.Rook, color: Color.Black };
    board[0][0] = { type: PieceType.King, color: Color.Black };
    const state = makeState({ board, turn: Color.White });
    expect(evaluateGameStatus(state)).toBe(GameStatus.Check);
  });

  it('returns Normal when no check', () => {
    const state = createInitialGameState();
    expect(evaluateGameStatus(state)).toBe(GameStatus.Normal);
  });
});

// ─── Fool's Mate (Checkmate in 2) ────────────────────────────────────────────

describe('evaluateGameStatus — Fool\'s Mate (Checkmate)', () => {
  it('detects checkmate after fool\'s mate sequence', () => {
    // 1. f3 e5  2. g4 Qh4#
    // White: f3 = row 5, col 5 pawn moves to row 4, col 5? No.
    // f-pawn: col 5 (a=0,b=1,c=2,d=3,e=4,f=5,g=6,h=7)
    // 1. f3: white pawn from row 6, col 5 → row 5, col 5
    // 2. e5: black pawn from row 1, col 4 → row 3, col 4
    // 3. g4: white pawn from row 6, col 6 → row 4, col 6
    // 4. Qh4#: black queen from row 0, col 3 → row 4, col 7
    let state = createInitialGameState();

    // 1. f3
    state = applyMove(state, { from: { row: 6, col: 5 }, to: { row: 5, col: 5 } });
    // 1... e5
    state = applyMove(state, { from: { row: 1, col: 4 }, to: { row: 3, col: 4 } });
    // 2. g4
    state = applyMove(state, { from: { row: 6, col: 6 }, to: { row: 4, col: 6 } });
    // 2... Qh4#
    state = applyMove(state, { from: { row: 0, col: 3 }, to: { row: 4, col: 7 } });

    expect(evaluateGameStatus(state)).toBe(GameStatus.Checkmate);
  });
});

// ─── Scholar's Mate (Checkmate in 4) ─────────────────────────────────────────

describe('evaluateGameStatus — Scholar\'s Mate (Checkmate)', () => {
  it('detects checkmate after scholar\'s mate sequence', () => {
    // 1. e4 e5  2. Bc4 Nc6  3. Qh5 Nf6?  4. Qxf7#
    let state = createInitialGameState();

    // 1. e4
    state = applyMove(state, { from: { row: 6, col: 4 }, to: { row: 4, col: 4 } });
    // 1... e5
    state = applyMove(state, { from: { row: 1, col: 4 }, to: { row: 3, col: 4 } });
    // 2. Bc4 (bishop from f1 = row 7, col 5 → row 4, col 2)
    state = applyMove(state, { from: { row: 7, col: 5 }, to: { row: 4, col: 2 } });
    // 2... Nc6 (knight from b8 = row 0, col 1 → row 2, col 2)
    state = applyMove(state, { from: { row: 0, col: 1 }, to: { row: 2, col: 2 } });
    // 3. Qh5 (queen from d1 = row 7, col 3 → row 3, col 7)
    state = applyMove(state, { from: { row: 7, col: 3 }, to: { row: 3, col: 7 } });
    // 3... Nf6 (knight from g8 = row 0, col 6 → row 2, col 5)
    state = applyMove(state, { from: { row: 0, col: 6 }, to: { row: 2, col: 5 } });
    // 4. Qxf7# (queen from row 3, col 7 → row 1, col 5)
    state = applyMove(state, { from: { row: 3, col: 7 }, to: { row: 1, col: 5 } });

    expect(evaluateGameStatus(state)).toBe(GameStatus.Checkmate);
  });
});

// ─── Checkmate from manually constructed positions ────────────────────────────

describe('evaluateGameStatus — Checkmate (constructed positions)', () => {
  it('detects back-rank checkmate', () => {
    // Black king in corner (row 0, col 0), white rook on row 0, col 7, white rook on row 1 — no escape
    const board = emptyBoard();
    board[0][0] = { type: PieceType.King, color: Color.Black };
    board[0][7] = { type: PieceType.Rook, color: Color.White };
    board[1][7] = { type: PieceType.Rook, color: Color.White };
    board[7][4] = { type: PieceType.King, color: Color.White };
    const state = makeState({ board, turn: Color.Black });
    expect(evaluateGameStatus(state)).toBe(GameStatus.Checkmate);
  });

  it('detects checkmate with queen and king', () => {
    // Black king at h8 (row 0, col 7), white queen at g6 (row 2, col 6), white king at f6 (row 2, col 5)
    const board = emptyBoard();
    board[0][7] = { type: PieceType.King, color: Color.Black };
    board[2][6] = { type: PieceType.Queen, color: Color.White };
    board[2][5] = { type: PieceType.King, color: Color.White };
    const state = makeState({ board, turn: Color.Black });
    expect(evaluateGameStatus(state)).toBe(GameStatus.Checkmate);
  });
});

// ─── Stalemate ────────────────────────────────────────────────────────────────

describe('evaluateGameStatus — Stalemate', () => {
  it('detects stalemate when black king has no legal moves and is not in check', () => {
    // Classic stalemate: black king at a8 (row 0, col 0), white queen at b6 (row 2, col 1),
    // white king at c6 (row 2, col 2) — black king cannot move; not in check
    const board = emptyBoard();
    board[0][0] = { type: PieceType.King, color: Color.Black };
    board[2][1] = { type: PieceType.Queen, color: Color.White };
    board[2][2] = { type: PieceType.King, color: Color.White };
    const state = makeState({ board, turn: Color.Black });
    expect(evaluateGameStatus(state)).toBe(GameStatus.Stalemate);
  });

  it('detects stalemate with only king vs queen (another position)', () => {
    // Black king at h8 (row 0, col 7), white queen at f7 (row 1, col 5), white king at f6 (row 2, col 5)
    // Black king is stalemated (queen on f7 covers g8 and g7; king covers f7,f8 via queen adjacency is tricky)
    // Let's use a known stalemate: black king at a8, white king at a6, white queen at b6
    // king a6 = (row 2, col 0), queen b6 = (row 2, col 1), black king a8 = (row 0, col 0)
    const board = emptyBoard();
    board[0][0] = { type: PieceType.King, color: Color.Black };
    board[2][0] = { type: PieceType.King, color: Color.White };
    board[2][1] = { type: PieceType.Queen, color: Color.White };
    const state = makeState({ board, turn: Color.Black });
    expect(evaluateGameStatus(state)).toBe(GameStatus.Stalemate);
  });

  it('distinguishes stalemate from checkmate', () => {
    // Stalemate position should NOT be checkmate
    const board = emptyBoard();
    board[0][0] = { type: PieceType.King, color: Color.Black };
    board[2][1] = { type: PieceType.Queen, color: Color.White };
    board[2][2] = { type: PieceType.King, color: Color.White };
    const state = makeState({ board, turn: Color.Black });
    const status = evaluateGameStatus(state);
    expect(status).toBe(GameStatus.Stalemate);
    expect(status).not.toBe(GameStatus.Checkmate);
  });

  it('returns Normal (not stalemate) when player has legal moves', () => {
    const state = createInitialGameState();
    expect(evaluateGameStatus(state)).not.toBe(GameStatus.Stalemate);
  });
});

// ─── GameState status field after applyMove ───────────────────────────────────

describe('GameState.status after applyMove', () => {
  it('status is updated to Checkmate after fool\'s mate', () => {
    let state = createInitialGameState();
    state = applyMove(state, { from: { row: 6, col: 5 }, to: { row: 5, col: 5 } });
    state = applyMove(state, { from: { row: 1, col: 4 }, to: { row: 3, col: 4 } });
    state = applyMove(state, { from: { row: 6, col: 6 }, to: { row: 4, col: 6 } });
    state = applyMove(state, { from: { row: 0, col: 3 }, to: { row: 4, col: 7 } });
    expect(state.status).toBe(GameStatus.Checkmate);
  });

  it('status is updated to Check when a move puts opponent in check', () => {
    // Move white rook to put black king in check
    const board = emptyBoard();
    board[7][4] = { type: PieceType.King, color: Color.White };
    board[0][4] = { type: PieceType.King, color: Color.Black };
    board[7][0] = { type: PieceType.Rook, color: Color.White };
    const state = makeState({ board, turn: Color.White });
    // White rook moves to row 0, col 0 — attacks black king on row 0
    const next = applyMove(state, { from: { row: 7, col: 0 }, to: { row: 0, col: 0 } });
    expect(next.status).toBe(GameStatus.Check);
  });
});

// ─── getAllLegalMoves ─────────────────────────────────────────────────────────

describe('getAllLegalMoves', () => {
  it('returns empty array in a checkmate position', () => {
    const board = emptyBoard();
    board[0][0] = { type: PieceType.King, color: Color.Black };
    board[2][1] = { type: PieceType.Queen, color: Color.White };
    board[2][2] = { type: PieceType.King, color: Color.White };
    const state = makeState({ board, turn: Color.Black });
    expect(getAllLegalMoves(state, Color.Black)).toHaveLength(0);
  });

  it('returns empty array in a stalemate position', () => {
    const board = emptyBoard();
    board[0][0] = { type: PieceType.King, color: Color.Black };
    board[2][1] = { type: PieceType.Queen, color: Color.White };
    board[2][2] = { type: PieceType.King, color: Color.White };
    const state = makeState({ board, turn: Color.Black });
    // In stalemate black has 0 legal moves
    expect(getAllLegalMoves(state, Color.Black)).toHaveLength(0);
  });

  it('returns 20 moves for White in initial position', () => {
    const state = createInitialGameState();
    const moves = getAllLegalMoves(state, Color.White);
    expect(moves).toHaveLength(20);
  });

  it('returns 20 moves for Black in initial position', () => {
    // Let white move first (irrelevant pawn push), then check black
    let state = createInitialGameState();
    state = applyMove(state, { from: { row: 6, col: 4 }, to: { row: 4, col: 4 } });
    const moves = getAllLegalMoves(state, Color.Black);
    expect(moves).toHaveLength(20);
  });
});

// ─── getLegalMoves ────────────────────────────────────────────────────────────

describe('getLegalMoves', () => {
  it('a pinned piece has no legal moves', () => {
    // White king at e1 (row 7, col 4), white rook at e4 (row 4, col 4), black rook at e8 (row 0, col 4)
    // The white rook is pinned along the e-file
    const board = emptyBoard();
    board[7][4] = { type: PieceType.King, color: Color.White };
    board[4][4] = { type: PieceType.Rook, color: Color.White };
    board[0][4] = { type: PieceType.Rook, color: Color.Black };
    board[0][0] = { type: PieceType.King, color: Color.Black };
    const state = makeState({ board, turn: Color.White });
    // Pinned rook can only move along the e-file (rows 1-6 col 4, excluding squares occupied)
    const moves = getLegalMoves(state, { row: 4, col: 4 });
    // All moves must stay on column 4
    expect(moves.length).toBeGreaterThan(0);
    for (const move of moves) {
      expect(move.to.col).toBe(4);
    }
  });

  it('king cannot move into check', () => {
    const board = emptyBoard();
    board[7][4] = { type: PieceType.King, color: Color.White };
    board[0][4] = { type: PieceType.Rook, color: Color.Black };
    board[0][3] = { type: PieceType.Rook, color: Color.Black };
    board[0][5] = { type: PieceType.Rook, color: Color.Black };
    board[0][0] = { type: PieceType.King, color: Color.Black };
    const state = makeState({ board, turn: Color.White });
    const moves = getLegalMoves(state, { row: 7, col: 4 });
    // King cannot move to col 3, 4, 5 (attacked by rooks)
    for (const move of moves) {
      expect([3, 4, 5]).not.toContain(move.to.col);
    }
  });

  it('a king in check must resolve the check', () => {
    const board = emptyBoard();
    board[7][4] = { type: PieceType.King, color: Color.White };
    board[0][4] = { type: PieceType.Rook, color: Color.Black };
    board[0][0] = { type: PieceType.King, color: Color.Black };
    const state = makeState({ board, turn: Color.White });
    const moves = getLegalMoves(state, { row: 7, col: 4 });
    // Every resulting position must not leave white king in check
    for (const move of moves) {
      const next = applyMove(state, move);
      expect(isKingInCheck(next.board, Color.White)).toBe(false);
    }
  });
});

// ─── Board freeze after checkmate / stalemate ─────────────────────────────────

describe('Board freezes after game-ending status', () => {
  it('getAllLegalMoves returns [] after checkmate — board is frozen', () => {
    let state = createInitialGameState();
    // Fool's mate
    state = applyMove(state, { from: { row: 6, col: 5 }, to: { row: 5, col: 5 } });
    state = applyMove(state, { from: { row: 1, col: 4 }, to: { row: 3, col: 4 } });
    state = applyMove(state, { from: { row: 6, col: 6 }, to: { row: 4, col: 6 } });
    state = applyMove(state, { from: { row: 0, col: 3 }, to: { row: 4, col: 7 } });
    expect(state.status).toBe(GameStatus.Checkmate);
    expect(getAllLegalMoves(state, state.turn)).toHaveLength(0);
  });

  it('getAllLegalMoves returns [] after stalemate — board is frozen', () => {
    const board = emptyBoard();
    board[0][0] = { type: PieceType.King, color: Color.Black };
    board[2][1] = { type: PieceType.Queen, color: Color.White };
    board[2][2] = { type: PieceType.King, color: Color.White };
    const state = makeState({ board, turn: Color.Black, status: GameStatus.Stalemate });
    expect(getAllLegalMoves(state, Color.Black)).toHaveLength(0);
  });
});

// ─── Edge cases ───────────────────────────────────────────────────────────────

describe('Edge cases', () => {
  it('isKingInCheck handles board with no king gracefully', () => {
    const board = emptyBoard();
    board[4][4] = { type: PieceType.Rook, color: Color.Black };
    // No white king — should return false per contract
    expect(isKingInCheck(board, Color.White)).toBe(false);
  });

  it('evaluateGameStatus returns Normal at game start', () => {
    const state = createInitialGameState();
    expect(evaluateGameStatus(state)).toBe(GameStatus.Normal);
  });

  it('check is not stalemate', () => {
    const board = emptyBoard();
    board[7][4] = { type: PieceType.King, color: Color.White };
    board[0][4] = { type: PieceType.Rook, color: Color.Black };
    board[0][0] = { type: PieceType.King, color: Color.Black };
    const state = makeState({ board, turn: Color.White });
    const status = evaluateGameStatus(state);
    expect(status).toBe(GameStatus.Check);
    expect(status).not.toBe(GameStatus.Stalemate);
  });

  it('recognises that moving out of check results in Normal status', () => {
    const board = emptyBoard();
    board[7][4] = { type: PieceType.King, color: Color.White };
    board[0][4] = { type: PieceType.Rook, color: Color.Black };
    board[0][0] = { type: PieceType.King, color: Color.Black };
    const state = makeState({ board, turn: Color.White });
    // White king moves out of the rook's column
    const next = applyMove(state, { from: { row: 7, col: 4 }, to: { row: 7, col: 3 } });
    expect(isKingInCheck(next.board, Color.White)).toBe(false);
  });

  it('a move that exposes the king to check is illegal', () => {
    const board = emptyBoard();
    board[7][4] = { type: PieceType.King, color: Color.White };
    // White rook between king and enemy rook — moving it would expose king
    board[5][4] = { type: PieceType.Rook, color: Color.White };
    board[0][4] = { type: PieceType.Rook, color: Color.Black };
    board[0][0] = { type: PieceType.King, color: Color.Black };
    const state = makeState({ board, turn: Color.White });
    const legalMoves = getLegalMoves(state, { row: 5, col: 4 });
    // No move by the rook should leave the white king in check
    for (const move of legalMoves) {
      const next = applyMove(state, move);
      expect(isKingInCheck(next.board, Color.White)).toBe(false);
    }
  });
});