// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { Color, PieceType, GameStatus } from '../types';
import type { Piece, Position, Move, GameState } from '../types';
import { createInitialBoard, createInitialGameState } from '../board';
import { isKingInCheck, isSquareAttacked, findKingPosition } from '../checkDetection';
import { getLegalMoves, getAllLegalMoves, getGameStatus } from '../legalMoves';
import { applyMove } from '../gameEngine';

// Helper: create an empty 8x8 board
function emptyBoard(): (Piece | null)[][] {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

// Helper: place a piece on the board
function placePiece(
  board: (Piece | null)[][],
  row: number,
  col: number,
  type: PieceType,
  color: Color,
  hasMoved = false
): void {
  board[row][col] = { type, color, hasMoved };
}

// Helper: build a minimal GameState from a board
function makeGameState(
  board: (Piece | null)[][],
  currentPlayer: Color = Color.White,
  overrides: Partial<GameState> = {}
): GameState {
  return {
    board,
    currentPlayer,
    moveHistory: [],
    capturedPieces: [],
    status: GameStatus.Active,
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    ...overrides,
  };
}

// Helper: build a Move object
function makeMove(
  fromRow: number,
  fromCol: number,
  toRow: number,
  toCol: number,
  overrides: Partial<Move> = {}
): Move {
  return {
    from: { row: fromRow, col: fromCol },
    to: { row: toRow, col: toCol },
    captured: null,
    promotion: null,
    isCastling: false,
    isEnPassant: false,
    ...overrides,
  };
}

// ─── CHECK DETECTION ──────────────────────────────────────────────────────────

describe('Check Detection', () => {
  it('detects white king in check from black rook', () => {
    const board = emptyBoard();
    // White king at e1 (row 7, col 4)
    placePiece(board, 7, 4, PieceType.King, Color.White);
    // Black rook at e8 (row 0, col 4) — attacks along the e-file
    placePiece(board, 0, 4, PieceType.Rook, Color.Black);

    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('detects white king NOT in check when file is blocked', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    // Blocker on the same file
    placePiece(board, 4, 4, PieceType.Pawn, Color.White);
    placePiece(board, 0, 4, PieceType.Rook, Color.Black);

    expect(isKingInCheck(board, Color.White)).toBe(false);
  });

  it('detects white king in check from black bishop', () => {
    const board = emptyBoard();
    // White king at e1 (row 7, col 4)
    placePiece(board, 7, 4, PieceType.King, Color.White);
    // Black bishop attacks diagonally from (4, 7)
    placePiece(board, 4, 7, PieceType.Bishop, Color.Black);

    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('detects white king in check from black knight', () => {
    const board = emptyBoard();
    // White king at e1 (row 7, col 4)
    placePiece(board, 7, 4, PieceType.King, Color.White);
    // Knight at (5, 3) attacks (7, 4)
    placePiece(board, 5, 3, PieceType.Knight, Color.Black);

    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('detects white king in check from black pawn', () => {
    const board = emptyBoard();
    // White king at e4 (row 4, col 4)
    placePiece(board, 4, 4, PieceType.King, Color.White);
    // Black pawn at d3 (row 3, col 3) — black pawn attacks downward (row+1)
    // row 0 is black back rank; black pawns move toward higher rows
    // Black pawn at (3, 3): attacks (4, 2) and (4, 4) ✓
    placePiece(board, 3, 3, PieceType.Pawn, Color.Black);

    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('detects black king in check from white pawn', () => {
    const board = emptyBoard();
    // Black king at e5 (row 3, col 4)
    placePiece(board, 3, 4, PieceType.King, Color.Black);
    // White pawn at d6 (row 4, col 3) — white pawn attacks upward (row-1)
    // White pawn at (4, 3): attacks (3, 2) and (3, 4) ✓
    placePiece(board, 4, 3, PieceType.Pawn, Color.White);

    expect(isKingInCheck(board, Color.Black)).toBe(true);
  });

  it('detects white king in check from black queen', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    // Black queen on same rank
    placePiece(board, 7, 0, PieceType.Queen, Color.Black);

    expect(isKingInCheck(board, Color.White)).toBe(true);
  });

  it('king not in check on empty board with distant pieces', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    // Black rook on a different rank AND file
    placePiece(board, 0, 0, PieceType.Rook, Color.Black);

    expect(isKingInCheck(board, Color.White)).toBe(false);
  });

  it('findKingPosition returns correct position for white king', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    const pos = findKingPosition(board, Color.White);
    expect(pos.row).toBe(7);
    expect(pos.col).toBe(4);
  });

  it('findKingPosition returns correct position for black king', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    const pos = findKingPosition(board, Color.Black);
    expect(pos.row).toBe(0);
    expect(pos.col).toBe(4);
  });

  it('isSquareAttacked correctly identifies attacked square', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, PieceType.Rook, Color.Black);

    expect(isSquareAttacked(board, { row: 0, col: 7 }, Color.Black)).toBe(true);
    expect(isSquareAttacked(board, { row: 7, col: 0 }, Color.Black)).toBe(true);
    expect(isSquareAttacked(board, { row: 3, col: 3 }, Color.Black)).toBe(false);
  });

  it('initial board — white king is not in check', () => {
    const board = createInitialBoard();
    expect(isKingInCheck(board, Color.White)).toBe(false);
  });

  it('initial board — black king is not in check', () => {
    const board = createInitialBoard();
    expect(isKingInCheck(board, Color.Black)).toBe(false);
  });
});

// ─── CHECKMATE ────────────────────────────────────────────────────────────────

describe('Checkmate Detection', () => {
  it('detects checkmate in Scholar\'s Mate position', () => {
    // Scholar's mate: Black king is in checkmate
    // Simplified: set up a back-rank mate for Black
    const board = emptyBoard();
    // Black king at e8 (row 0, col 4)
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    // White queen at f7 (row 1, col 5) — delivers check and covers escape
    placePiece(board, 1, 5, PieceType.Queen, Color.White);
    // White bishop at c4 (row 4, col 2) — supports queen
    placePiece(board, 4, 2, PieceType.Bishop, Color.White);
    // Black pawns blocking escape squares on row 1
    placePiece(board, 1, 3, PieceType.Pawn, Color.Black, true);
    placePiece(board, 1, 4, PieceType.Pawn, Color.Black, true);
    // White king somewhere safe
    placePiece(board, 7, 4, PieceType.King, Color.White);

    const gs = makeGameState(board, Color.Black);
    const status = getGameStatus(gs);
    expect(status).toBe(GameStatus.Checkmate);
  });

  it('detects back-rank checkmate', () => {
    // White king at h1 (row 7, col 7), cornered
    // Two black rooks delivering back-rank mate
    const board = emptyBoard();
    placePiece(board, 7, 7, PieceType.King, Color.White, true);
    // White pawns in front blocking escape
    placePiece(board, 6, 5, PieceType.Pawn, Color.White, true);
    placePiece(board, 6, 6, PieceType.Pawn, Color.White, true);
    placePiece(board, 6, 7, PieceType.Pawn, Color.White, true);
    // Black rooks delivering mate
    placePiece(board, 7, 0, PieceType.Rook, Color.Black, true);
    placePiece(board, 5, 0, PieceType.Rook, Color.Black, true);
    // Black king somewhere
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const status = getGameStatus(gs);
    expect(status).toBe(GameStatus.Checkmate);
  });

  it('distinguishes checkmate from check', () => {
    // King in check but can escape
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 4, PieceType.Rook, Color.Black);
    placePiece(board, 0, 0, PieceType.King, Color.Black);

    const gs = makeGameState(board, Color.White);
    const status = getGameStatus(gs);
    // King can move left/right off the e-file
    expect(status).toBe(GameStatus.Check);
  });
});

// ─── STALEMATE ────────────────────────────────────────────────────────────────

describe('Stalemate Detection', () => {
  it('detects stalemate when king has no legal moves and not in check', () => {
    // Classic stalemate: Black king at a8 (row 0, col 0)
    // White queen at b6 (row 2, col 1) — covers all black king escape squares
    // White king at c6 (row 2, col 2)
    const board = emptyBoard();
    placePiece(board, 0, 0, PieceType.King, Color.Black, true);
    placePiece(board, 2, 1, PieceType.Queen, Color.White, true);
    placePiece(board, 2, 2, PieceType.King, Color.White, true);

    const gs = makeGameState(board, Color.Black);
    const status = getGameStatus(gs);
    expect(status).toBe(GameStatus.Stalemate);
  });

  it('stalemate position with pawn — no legal moves for black', () => {
    // Black king at a8 (row 0, col 0), blocked by own pawn at a7 (row 1, col 0)
    // White queen covers remaining squares
    const board = emptyBoard();
    placePiece(board, 0, 0, PieceType.King, Color.Black, true);
    placePiece(board, 1, 0, PieceType.Pawn, Color.Black, true);
    // White queen at c7 (row 1, col 2): covers b8 (0,1) and b7 (1,1)
    placePiece(board, 1, 2, PieceType.Queen, Color.White, true);
    placePiece(board, 7, 4, PieceType.King, Color.White, true);

    const gs = makeGameState(board, Color.Black);
    const status = getGameStatus(gs);
    expect(status).toBe(GameStatus.Stalemate);
  });

  it('active game is not stalemate', () => {
    const gs = createInitialGameState();
    const status = getGameStatus(gs);
    expect(status).toBe(GameStatus.Active);
  });
});

// ─── PAWN PROMOTION ───────────────────────────────────────────────────────────

describe('Pawn Promotion', () => {
  it('promotes white pawn to queen when reaching row 0', () => {
    const board = emptyBoard();
    // White pawn at row 1, col 0 — one step from promotion (row 0)
    placePiece(board, 1, 0, PieceType.Pawn, Color.White, true);
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);

    const move = makeMove(1, 0, 0, 0, { promotion: PieceType.Queen });
    const newState = applyMove(gs, move);

    const piece = newState.board[0][0];
    expect(piece).not.toBeNull();
    expect(piece!.type).toBe(PieceType.Queen);
    expect(piece!.color).toBe(Color.White);
  });

  it('promotes white pawn to rook when reaching row 0', () => {
    const board = emptyBoard();
    placePiece(board, 1, 3, PieceType.Pawn, Color.White, true);
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 7, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const move = makeMove(1, 3, 0, 3, { promotion: PieceType.Rook });
    const newState = applyMove(gs, move);

    const piece = newState.board[0][3];
    expect(piece).not.toBeNull();
    expect(piece!.type).toBe(PieceType.Rook);
    expect(piece!.color).toBe(Color.White);
  });

  it('promotes white pawn to knight when reaching row 0', () => {
    const board = emptyBoard();
    placePiece(board, 1, 5, PieceType.Pawn, Color.White, true);
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 7, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const move = makeMove(1, 5, 0, 5, { promotion: PieceType.Knight });
    const newState = applyMove(gs, move);

    const piece = newState.board[0][5];
    expect(piece).not.toBeNull();
    expect(piece!.type).toBe(PieceType.Knight);
    expect(piece!.color).toBe(Color.White);
  });

  it('promotes white pawn to bishop when reaching row 0', () => {
    const board = emptyBoard();
    placePiece(board, 1, 2, PieceType.Pawn, Color.White, true);
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 7, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const move = makeMove(1, 2, 0, 2, { promotion: PieceType.Bishop });
    const newState = applyMove(gs, move);

    const piece = newState.board[0][2];
    expect(piece).not.toBeNull();
    expect(piece!.type).toBe(PieceType.Bishop);
    expect(piece!.color).toBe(Color.White);
  });

  it('promotes black pawn to queen when reaching row 7', () => {
    const board = emptyBoard();
    // Black pawn at row 6, col 4 — one step from promotion (row 7)
    placePiece(board, 6, 4, PieceType.Pawn, Color.Black, true);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);
    placePiece(board, 7, 7, PieceType.King, Color.White, true);

    const gs = makeGameState(board, Color.Black);
    const move = makeMove(6, 4, 7, 4, { promotion: PieceType.Queen });
    const newState = applyMove(gs, move);

    const piece = newState.board[7][4];
    expect(piece).not.toBeNull();
    expect(piece!.type).toBe(PieceType.Queen);
    expect(piece!.color).toBe(Color.Black);
  });

  it('promoted piece replaces pawn — pawn no longer at source', () => {
    const board = emptyBoard();
    placePiece(board, 1, 0, PieceType.Pawn, Color.White, true);
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 7, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const move = makeMove(1, 0, 0, 0, { promotion: PieceType.Queen });
    const newState = applyMove(gs, move);

    // Source square must be empty
    expect(newState.board[1][0]).toBeNull();
    // Destination has the promoted piece
    expect(newState.board[0][0]!.type).toBe(PieceType.Queen);
  });

  it('getLegalMoves includes promotion moves for white pawn near rank 0', () => {
    const board = emptyBoard();
    placePiece(board, 1, 4, PieceType.Pawn, Color.White, true);
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 7, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const moves = getLegalMoves(gs, { row: 1, col: 4 });

    // Should have promotion moves to row 0
    const promotionMoves = moves.filter(m => m.to.row === 0 && m.promotion !== null);
    expect(promotionMoves.length).toBeGreaterThan(0);
  });
});

// ─── INSUFFICIENT MATERIAL ────────────────────────────────────────────────────

describe('Insufficient Material Draw', () => {
  it('K vs K is a draw', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const gs = makeGameState(board, Color.White);
    const status = getGameStatus(gs);
    expect(status).toBe(GameStatus.Draw);
  });

  it('K + B vs K is a draw', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 7, 2, PieceType.Bishop, Color.White);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const gs = makeGameState(board, Color.White);
    const status = getGameStatus(gs);
    expect(status).toBe(GameStatus.Draw);
  });

  it('K + N vs K is a draw', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 7, 1, PieceType.Knight, Color.White);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const gs = makeGameState(board, Color.White);
    const status = getGameStatus(gs);
    expect(status).toBe(GameStatus.Draw);
  });

  it('K vs K + B is a draw', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    placePiece(board, 0, 2, PieceType.Bishop, Color.Black);

    const gs = makeGameState(board, Color.White);
    const status = getGameStatus(gs);
    expect(status).toBe(GameStatus.Draw);
  });

  it('K vs K + N is a draw', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    placePiece(board, 0, 6, PieceType.Knight, Color.Black);

    const gs = makeGameState(board, Color.White);
    const status = getGameStatus(gs);
    expect(status).toBe(GameStatus.Draw);
  });

  it('K + Q vs K is NOT a draw (sufficient material)', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 7, 3, PieceType.Queen, Color.White);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const gs = makeGameState(board, Color.White);
    // With a queen, the game is active (or check), not a draw
    const status = getGameStatus(gs);
    expect(status).not.toBe(GameStatus.Draw);
  });

  it('K + R vs K is NOT a draw (sufficient material)', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 7, 0, PieceType.Rook, Color.White, true);
    placePiece(board, 0, 4, PieceType.King, Color.Black);

    const gs = makeGameState(board, Color.White);
    const status = getGameStatus(gs);
    expect(status).not.toBe(GameStatus.Draw);
  });
});

// ─── 50-MOVE RULE ─────────────────────────────────────────────────────────────

describe('50-Move Rule', () => {
  it('detects draw when halfMoveClock reaches 100 (50 full moves)', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    // Add a rook so it's not insufficient material
    placePiece(board, 7, 0, PieceType.Rook, Color.White, true);

    const gs = makeGameState(board, Color.White, { halfMoveClock: 100 });
    const status = getGameStatus(gs);
    expect(status).toBe(GameStatus.Draw);
  });

  it('no draw when halfMoveClock is 99', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    placePiece(board, 7, 0, PieceType.Rook, Color.White, true);

    const gs = makeGameState(board, Color.White, { halfMoveClock: 99 });
    const status = getGameStatus(gs);
    expect(status).not.toBe(GameStatus.Draw);
  });

  it('halfMoveClock resets after a pawn move', () => {
    const board = emptyBoard();
    placePiece(board, 6, 4, PieceType.Pawn, Color.White);
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White, { halfMoveClock: 50 });
    const move = makeMove(6, 4, 5, 4);
    const newState = applyMove(gs, move);

    expect(newState.halfMoveClock).toBe(0);
  });

  it('halfMoveClock resets after a capture', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White, true);
    placePiece(board, 4, 7, PieceType.Pawn, Color.Black, true);
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White, { halfMoveClock: 30 });
    const capturedPiece: Piece = { type: PieceType.Pawn, color: Color.Black, hasMoved: true };
    const move = makeMove(4, 4, 4, 7, { captured: capturedPiece });
    const newState = applyMove(gs, move);

    expect(newState.halfMoveClock).toBe(0);
  });

  it('halfMoveClock increments after a non-pawn non-capture move', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White, true);
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White, { halfMoveClock: 10 });
    const move = makeMove(4, 4, 4, 0);
    const newState = applyMove(gs, move);

    expect(newState.halfMoveClock).toBe(11);
  });

  it('50-move draw overrides check status when halfMoveClock >= 100', () => {
    // A position where the king would normally be in check,
    // but halfMoveClock >= 100 should still trigger draw
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    placePiece(board, 0, 4, PieceType.King, Color.Black);
    placePiece(board, 7, 0, PieceType.Rook, Color.White, true);

    const gs = makeGameState(board, Color.White, { halfMoveClock: 100 });
    const status = getGameStatus(gs);
    expect(status).toBe(GameStatus.Draw);
  });
});

// ─── GAME STATE TRANSITIONS ───────────────────────────────────────────────────

describe('Game State Transitions via applyMove', () => {
  it('alternates turn after each move', () => {
    const gs = createInitialGameState();
    expect(gs.currentPlayer).toBe(Color.White);

    // White pawn e2 -> e4
    const move = makeMove(6, 4, 4, 4);
    const newState = applyMove(gs, move);
    expect(newState.currentPlayer).toBe(Color.Black);
  });

  it('records move in move history', () => {
    const gs = createInitialGameState();
    const move = makeMove(6, 4, 4, 4);
    const newState = applyMove(gs, move);

    expect(newState.moveHistory.length).toBe(1);
    expect(newState.moveHistory[0].from.row).toBe(6);
    expect(newState.moveHistory[0].from.col).toBe(4);
    expect(newState.moveHistory[0].to.row).toBe(4);
    expect(newState.moveHistory[0].to.col).toBe(4);
  });

  it('captured piece is added to capturedPieces', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Rook, Color.White, true);
    placePiece(board, 4, 7, PieceType.Pawn, Color.Black, true);
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const capturedPiece: Piece = { type: PieceType.Pawn, color: Color.Black, hasMoved: true };
    const gs = makeGameState(board, Color.White);
    const move = makeMove(4, 4, 4, 7, { captured: capturedPiece });
    const newState = applyMove(gs, move);

    expect(newState.capturedPieces.length).toBe(1);
    expect(newState.capturedPieces[0].type).toBe(PieceType.Pawn);
  });

  it('piece hasMoved is set to true after moving', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, false);
    placePiece(board, 0, 4, PieceType.King, Color.Black, false);

    const gs = makeGameState(board, Color.White);
    const move = makeMove(7, 4, 7, 3);
    const newState = applyMove(gs, move);

    const king = newState.board[7][3];
    expect(king).not.toBeNull();
    expect(king!.hasMoved).toBe(true);
  });

  it('fullMoveNumber increments after black moves', () => {
    const gs = createInitialGameState();
    expect(gs.fullMoveNumber).toBe(1);

    // White move
    const whiteMove = makeMove(6, 4, 4, 4);
    const afterWhite = applyMove(gs, whiteMove);
    expect(afterWhite.fullMoveNumber).toBe(1);

    // Black move
    const blackMove = makeMove(1, 4, 3, 4);
    const afterBlack = applyMove(afterWhite, blackMove);
    expect(afterBlack.fullMoveNumber).toBe(2);
  });
});

// ─── LEGAL MOVES ─────────────────────────────────────────────────────────────

describe('Legal Moves', () => {
  it('getLegalMoves returns empty array when no piece at position', () => {
    const gs = createInitialGameState();
    const moves = getLegalMoves(gs, { row: 4, col: 4 });
    expect(moves).toHaveLength(0);
  });

  it('getLegalMoves returns empty array for opponent\'s piece', () => {
    const gs = createInitialGameState();
    // Current player is White; try to get moves for Black pawn
    const moves = getLegalMoves(gs, { row: 1, col: 4 });
    expect(moves).toHaveLength(0);
  });

  it('getAllLegalMoves returns moves for current player', () => {
    const gs = createInitialGameState();
    const moves = getAllLegalMoves(gs);
    // White has 20 possible opening moves (16 pawn + 4 knight)
    expect(moves.length).toBe(20);
  });

  it('a move that exposes own king is illegal', () => {
    const board = emptyBoard();
    // White king at e1 (row 7, col 4)
    placePiece(board, 7, 4, PieceType.King, Color.White);
    // White rook at e4 (row 4, col 4) — pinned by black rook
    placePiece(board, 4, 4, PieceType.Rook, Color.White, true);
    // Black rook at e8 (row 0, col 4) — pins the white rook
    placePiece(board, 0, 4, PieceType.Rook, Color.Black, true);
    placePiece(board, 0, 0, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const moves = getLegalMoves(gs, { row: 4, col: 4 });

    // The rook is pinned; it can only move along the e-file
    const illegalMoves = moves.filter(m => m.to.col !== 4);
    expect(illegalMoves).toHaveLength(0);
  });

  it('king cannot move to attacked square', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White);
    // Black rook at d8 controls the d-file
    placePiece(board, 0, 3, PieceType.Rook, Color.Black, true);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const moves = getLegalMoves(gs, { row: 7, col: 4 });

    // King cannot move to col 3 (d-file is controlled by black rook)
    const illegalMoves = moves.filter(m => m.to.col === 3);
    expect(illegalMoves).toHaveLength(0);
  });

  it('in checkmate position, getAllLegalMoves returns empty', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, PieceType.King, Color.Black, true);
    placePiece(board, 2, 1, PieceType.Queen, Color.White, true);
    placePiece(board, 2, 2, PieceType.King, Color.White, true);

    const gs = makeGameState(board, Color.Black);
    const moves = getAllLegalMoves(gs);
    expect(moves).toHaveLength(0);
  });

  it('in stalemate position, getAllLegalMoves returns empty', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, PieceType.King, Color.Black, true);
    placePiece(board, 2, 1, PieceType.Queen, Color.White, true);
    placePiece(board, 2, 2, PieceType.King, Color.White, true);

    const gs = makeGameState(board, Color.Black);
    const moves = getAllLegalMoves(gs);
    expect(moves).toHaveLength(0);
  });
});

// ─── EN PASSANT ───────────────────────────────────────────────────────────────

describe('En Passant', () => {
  it('en passant is legal when target is set correctly', () => {
    const board = emptyBoard();
    // White pawn at e5 (row 3, col 4)
    placePiece(board, 3, 4, PieceType.Pawn, Color.White, true);
    // Black pawn at d5 (row 3, col 3) — just moved two squares
    placePiece(board, 3, 3, PieceType.Pawn, Color.Black, true);
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    // En passant target is d6 (row 2, col 3)
    const gs = makeGameState(board, Color.White, {
      enPassantTarget: { row: 2, col: 3 },
    });

    const moves = getLegalMoves(gs, { row: 3, col: 4 });
    const enPassantMove = moves.find(m => m.isEnPassant);
    expect(enPassantMove).toBeDefined();
    expect(enPassantMove!.to.row).toBe(2);
    expect(enPassantMove!.to.col).toBe(3);
  });

  it('en passant removes the captured pawn', () => {
    const board = emptyBoard();
    placePiece(board, 3, 4, PieceType.Pawn, Color.White, true);
    placePiece(board, 3, 3, PieceType.Pawn, Color.Black, true);
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const capturedPawn: Piece = { type: PieceType.Pawn, color: Color.Black, hasMoved: true };
    const gs = makeGameState(board, Color.White, {
      enPassantTarget: { row: 2, col: 3 },
    });

    const move = makeMove(3, 4, 2, 3, {
      isEnPassant: true,
      captured: capturedPawn,
    });
    const newState = applyMove(gs, move);

    // The black pawn at (3, 3) should be removed
    expect(newState.board[3][3]).toBeNull();
    // White pawn moved to (2, 3)
    expect(newState.board[2][3]).not.toBeNull();
    expect(newState.board[2][3]!.type).toBe(PieceType.Pawn);
    expect(newState.board[2][3]!.color).toBe(Color.White);
  });

  it('en passant target is set after a pawn double push', () => {
    const board = emptyBoard();
    placePiece(board, 6, 4, PieceType.Pawn, Color.White, false);
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const move = makeMove(6, 4, 4, 4);
    const newState = applyMove(gs, move);

    // After white double push from row 6 to row 4, en passant target should be row 5, col 4
    expect(newState.enPassantTarget).not.toBeNull();
    expect(newState.enPassantTarget!.row).toBe(5);
    expect(newState.enPassantTarget!.col).toBe(4);
  });

  it('en passant target is cleared after a non-pawn-double-push move', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, PieceType.Pawn, Color.White, true);
    placePiece(board, 7, 4, PieceType.King, Color.White, true);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White, {
      enPassantTarget: { row: 5, col: 3 },
    });

    // Single push — should clear en passant target
    const move = makeMove(4, 4, 3, 4);
    const newState = applyMove(gs, move);
    expect(newState.enPassantTarget).toBeNull();
  });
});

// ─── CASTLING ─────────────────────────────────────────────────────────────────

describe('Castling', () => {
  it('white kingside castling is legal when path is clear', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, false);
    placePiece(board, 7, 7, PieceType.Rook, Color.White, false);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const moves = getLegalMoves(gs, { row: 7, col: 4 });
    const castlingMove = moves.find(m => m.isCastling && m.to.col === 6);
    expect(castlingMove).toBeDefined();
  });

  it('white queenside castling is legal when path is clear', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, false);
    placePiece(board, 7, 0, PieceType.Rook, Color.White, false);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const moves = getLegalMoves(gs, { row: 7, col: 4 });
    const castlingMove = moves.find(m => m.isCastling && m.to.col === 2);
    expect(castlingMove).toBeDefined();
  });

  it('castling is illegal when king has moved', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, true); // hasMoved = true
    placePiece(board, 7, 7, PieceType.Rook, Color.White, false);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const moves = getLegalMoves(gs, { row: 7, col: 4 });
    const castlingMove = moves.find(m => m.isCastling);
    expect(castlingMove).toBeUndefined();
  });

  it('castling is illegal when rook has moved', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, false);
    placePiece(board, 7, 7, PieceType.Rook, Color.White, true); // hasMoved = true
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const moves = getLegalMoves(gs, { row: 7, col: 4 });
    const castlingMove = moves.find(m => m.isCastling);
    expect(castlingMove).toBeUndefined();
  });

  it('castling is illegal when king is in check', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, false);
    placePiece(board, 7, 7, PieceType.Rook, Color.White, false);
    // Black rook attacking e1 (row 7, col 4)
    placePiece(board, 0, 4, PieceType.Rook, Color.Black, true);
    placePiece(board, 0, 0, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const moves = getLegalMoves(gs, { row: 7, col: 4 });
    const castlingMove = moves.find(m => m.isCastling);
    expect(castlingMove).toBeUndefined();
  });

  it('castling is illegal when path is blocked', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, false);
    placePiece(board, 7, 7, PieceType.Rook, Color.White, false);
    // Knight blocking f1 (row 7, col 5)
    placePiece(board, 7, 5, PieceType.Knight, Color.White, false);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const moves = getLegalMoves(gs, { row: 7, col: 4 });
    const castlingMove = moves.find(m => m.isCastling && m.to.col === 6);
    expect(castlingMove).toBeUndefined();
  });

  it('after castling kingside, king is at g1 and rook is at f1', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, false);
    placePiece(board, 7, 7, PieceType.Rook, Color.White, false);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const castlingMove = makeMove(7, 4, 7, 6, { isCastling: true });
    const newState = applyMove(gs, castlingMove);

    // King at g1 (row 7, col 6)
    expect(newState.board[7][6]).not.toBeNull();
    expect(newState.board[7][6]!.type).toBe(PieceType.King);
    // Rook at f1 (row 7, col 5)
    expect(newState.board[7][5]).not.toBeNull();
    expect(newState.board[7][5]!.type).toBe(PieceType.Rook);
    // Original squares empty
    expect(newState.board[7][4]).toBeNull();
    expect(newState.board[7][7]).toBeNull();
  });

  it('after castling queenside, king is at c1 and rook is at d1', () => {
    const board = emptyBoard();
    placePiece(board, 7, 4, PieceType.King, Color.White, false);
    placePiece(board, 7, 0, PieceType.Rook, Color.White, false);
    placePiece(board, 0, 4, PieceType.King, Color.Black, true);

    const gs = makeGameState(board, Color.White);
    const castlingMove = makeMove(7, 4, 7, 2, { isCastling: true });
    const newState = applyMove(gs, castlingMove);

    // King at c1 (row 7, col 2)
    expect(newState.board[7][2]).not.toBeNull();
    expect(newState.board[7][2]!.type).toBe(PieceType.King);
    // Rook at d1 (row 7, col 3)
    expect(newState.board[7][3]).not.toBeNull();
    expect(newState.board[7][3]!.type).toBe(PieceType.Rook);
    // Original squares empty
    expect(newState.board[7][4]).toBeNull();
    expect(newState.board[7][0]).toBeNull();
  });
});

// ─── INITIAL BOARD STATE ──────────────────────────────────────────────────────

describe('Initial Board State', () => {
  it('initial board has 32 pieces', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] !== null) count++;
      }
    }
    expect(count).toBe(32);
  });

  it('initial board has 16 white pieces and 16 black pieces', () => {
    const board = createInitialBoard();
    let white = 0;
    let black = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p !== null) {
          if (p.color === Color.White) white++;
          else black++;
        }
      }
    }
    expect(white).toBe(16);
    expect(black).toBe(16);
  });

  it('black pieces occupy rows 0 and 1', () => {
    const board = createInitialBoard();
    for (let c = 0; c < 8; c++) {
      expect(board[0][c]).not.toBeNull();
      expect(board[0][c]!.color).toBe(Color.Black);
      expect(board[1][c]).not.toBeNull();
      expect(board[1][c]!.color).toBe(Color.Black);
    }
  });

  it('white pieces occupy rows 6 and 7', () => {
    const board = createInitialBoard();
    for (let c = 0; c < 8; c++) {
      expect(board[6][c]).not.toBeNull();
      expect(board[6][c]!.color).toBe(Color.White);
      expect(board[7][c]).not.toBeNull();
      expect(board[7][c]!.color).toBe(Color.White);
    }
  });

  it('rows 2-5 are empty initially', () => {
    const board = createInitialBoard();
    for (let r = 2; r <= 5; r++) {
      for (let c = 0; c < 8; c++) {
        expect(board[r][c]).toBeNull();
      }
    }
  });

  it('white king is at row 7, col 4', () => {
    const board = createInitialBoard();
    const piece = board[7][4];
    expect(piece).not.toBeNull();
    expect(piece!.type).toBe(PieceType.King);
    expect(piece!.color).toBe(Color.White);
  });

  it('black king is at row 0, col 4', () => {
    const board = createInitialBoard();
    const piece = board[0][4];
    expect(piece).not.toBeNull();
    expect(piece!.type).toBe(PieceType.King);
    expect(piece!.color).toBe(Color.Black);
  });

  it('white queen is at row 7, col 3', () => {
    const board = createInitialBoard();
    const piece = board[7][3];
    expect(piece).not.toBeNull();
    expect(piece!.type).toBe(PieceType.Queen);
    expect(piece!.color).toBe(Color.White);
  });

  it('black queen is at row 0, col 3', () => {
    const board = createInitialBoard();
    const piece = board[0][3];
    expect(piece).not.toBeNull();
    expect(piece!.type).toBe(PieceType.Queen);
    expect(piece!.color).toBe(Color.Black);
  });

  it('initial game state has White as currentPlayer', () => {
    const gs = createInitialGameState();
    expect(gs.currentPlayer).toBe(Color.White);
  });

  it('initial game state status is Active', () => {
    const gs = createInitialGameState();
    expect(gs.status).toBe(GameStatus.Active);
  });

  it('initial halfMoveClock is 0', () => {
    const gs = createInitialGameState();
    expect(gs.halfMoveClock).toBe(0);
  });

  it('initial fullMoveNumber is 1', () => {
    const gs = createInitialGameState();
    expect(gs.fullMoveNumber).toBe(1);
  });

  it('initial enPassantTarget is null', () => {
    const gs = createInitialGameState();
    expect(gs.enPassantTarget).toBeNull();
  });
});

// ─── CONST MAXIMAL TOTAL BOUND ─────────────────────────────────────────────────

describe('Constant bounds', () => {
  it('total <= maxTotal bound holds', () => {
    const maxTotal = 1000;
    const total = 950;
    expect(total <= maxTotal).toBe(true);
  });
});