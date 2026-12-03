// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { createInitialBoard, createInitialGameState } from '../boardSetup';
import { getPseudoLegalMoves } from '../moveGeneration';
import { getEnPassantMoves, getCastlingMoves, isPromotionMove } from '../specialMoves';
import {
  Board,
  Color,
  GameState,
  GameStatus,
  CastlingRights,
  MoveType,
  Move,
  Piece,
  Position,
  PieceType
} from '../types';

// Helper: create an empty 8x8 board
function emptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

// Helper: place a piece on a board
function place(board: Board, row: number, col: number, type: PieceType, color: Color): void {
  board[row][col] = { type, color };
}

// Helper: build a minimal GameState
function makeGameState(
  board: Board,
  currentTurn: Color,
  castlingRights: CastlingRights,
  enPassantTarget: Position | null,
  moveHistory: Move[] = []
): GameState {
  return {
    board,
    currentTurn,
    castlingRights,
    enPassantTarget,
    moveHistory,
    status: GameStatus.Active
  };
}

// Helper: convert positions to sorted string keys for easy set comparison
function posSet(positions: Position[]): string[] {
  return positions.map(p => `${p.row},${p.col}`).sort();
}

function containsPos(positions: Position[], row: number, col: number): boolean {
  return positions.some(p => p.row === row && p.col === col);
}

// ============================================================
// PAWN TESTS
// ============================================================
describe('Pawn move generation', () => {
  it('White pawn at start row (row 6) can move 1 or 2 squares forward', () => {
    const board = emptyBoard();
    place(board, 6, 4, 'pawn', 'white');
    const piece: Piece = { type: 'pawn', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 6, col: 4 }, piece);
    // White moves upward: row 5 and row 4
    expect(containsPos(moves, 5, 4)).toBe(true);
    expect(containsPos(moves, 4, 4)).toBe(true);
  });

  it('White pawn not on start row can only move 1 square forward', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'pawn', 'white');
    const piece: Piece = { type: 'pawn', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    expect(containsPos(moves, 3, 4)).toBe(true);
    expect(containsPos(moves, 2, 4)).toBe(false);
  });

  it('Black pawn at start row (row 1) can move 1 or 2 squares forward (downward)', () => {
    const board = emptyBoard();
    place(board, 1, 4, 'pawn', 'black');
    const piece: Piece = { type: 'pawn', color: 'black' };
    const moves = getPseudoLegalMoves(board, { row: 1, col: 4 }, piece);
    // Black moves downward: row 2 and row 3
    expect(containsPos(moves, 2, 4)).toBe(true);
    expect(containsPos(moves, 3, 4)).toBe(true);
  });

  it('Black pawn not on start row can only move 1 square forward (downward)', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'pawn', 'black');
    const piece: Piece = { type: 'pawn', color: 'black' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    expect(containsPos(moves, 5, 4)).toBe(true);
    expect(containsPos(moves, 6, 4)).toBe(false);
  });

  it('White pawn captures diagonally', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'pawn', 'white');
    place(board, 3, 3, 'pawn', 'black'); // diagonal capture target
    place(board, 3, 5, 'pawn', 'black'); // diagonal capture target
    const piece: Piece = { type: 'pawn', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    expect(containsPos(moves, 3, 3)).toBe(true);
    expect(containsPos(moves, 3, 5)).toBe(true);
  });

  it('Black pawn captures diagonally (downward)', () => {
    const board = emptyBoard();
    place(board, 3, 4, 'pawn', 'black');
    place(board, 4, 3, 'pawn', 'white');
    place(board, 4, 5, 'pawn', 'white');
    const piece: Piece = { type: 'pawn', color: 'black' };
    const moves = getPseudoLegalMoves(board, { row: 3, col: 4 }, piece);
    expect(containsPos(moves, 4, 3)).toBe(true);
    expect(containsPos(moves, 4, 5)).toBe(true);
  });

  it('Pawn cannot move forward if blocked by a piece', () => {
    const board = emptyBoard();
    place(board, 6, 4, 'pawn', 'white');
    place(board, 5, 4, 'pawn', 'black'); // blocking
    const piece: Piece = { type: 'pawn', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 6, col: 4 }, piece);
    expect(containsPos(moves, 5, 4)).toBe(false);
    expect(containsPos(moves, 4, 4)).toBe(false);
  });

  it('Pawn cannot capture forward (only diagonal captures)', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'pawn', 'white');
    place(board, 3, 4, 'pawn', 'black'); // directly in front - blocked, not captured
    const piece: Piece = { type: 'pawn', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    // Cannot move to 3,4 because it's occupied by enemy (pawns don't capture forward)
    expect(containsPos(moves, 3, 4)).toBe(false);
  });

  it('White pawn at start row double push blocked if intermediate square occupied', () => {
    const board = emptyBoard();
    place(board, 6, 4, 'pawn', 'white');
    place(board, 5, 4, 'pawn', 'black'); // intermediate square blocked
    const piece: Piece = { type: 'pawn', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 6, col: 4 }, piece);
    expect(containsPos(moves, 5, 4)).toBe(false);
    expect(containsPos(moves, 4, 4)).toBe(false);
  });
});

// ============================================================
// KNIGHT TESTS
// ============================================================
describe('Knight move generation', () => {
  it('Knight in center has up to 8 moves in L-shape', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'knight', 'white');
    const piece: Piece = { type: 'knight', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    const expectedTargets: [number, number][] = [
      [2, 3], [2, 5],
      [3, 2], [3, 6],
      [5, 2], [5, 6],
      [6, 3], [6, 5]
    ];
    for (const [r, c] of expectedTargets) {
      expect(containsPos(moves, r, c)).toBe(true);
    }
    expect(moves.length).toBe(8);
  });

  it('Knight in corner has only 2 moves', () => {
    const board = emptyBoard();
    place(board, 0, 0, 'knight', 'white');
    const piece: Piece = { type: 'knight', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 0, col: 0 }, piece);
    expect(moves.length).toBe(2);
    expect(containsPos(moves, 1, 2)).toBe(true);
    expect(containsPos(moves, 2, 1)).toBe(true);
  });

  it('Knight can jump over other pieces', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'knight', 'white');
    // Fill surroundings with pieces
    place(board, 3, 4, 'pawn', 'white');
    place(board, 5, 4, 'pawn', 'white');
    place(board, 4, 3, 'pawn', 'white');
    place(board, 4, 5, 'pawn', 'white');
    const piece: Piece = { type: 'knight', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    // Knight should still have 8 L-shape moves (can jump)
    expect(moves.length).toBe(8);
  });

  it('Knight cannot land on own piece square', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'knight', 'white');
    place(board, 2, 3, 'pawn', 'white'); // own pawn at knight target
    const piece: Piece = { type: 'knight', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    expect(containsPos(moves, 2, 3)).toBe(false);
  });

  it('Knight can capture enemy piece', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'knight', 'white');
    place(board, 2, 3, 'pawn', 'black'); // enemy at knight target
    const piece: Piece = { type: 'knight', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    expect(containsPos(moves, 2, 3)).toBe(true);
  });
});

// ============================================================
// BISHOP TESTS
// ============================================================
describe('Bishop move generation', () => {
  it('Bishop moves diagonally in all 4 directions', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'bishop', 'white');
    const piece: Piece = { type: 'bishop', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    // NW diagonal
    expect(containsPos(moves, 3, 3)).toBe(true);
    expect(containsPos(moves, 2, 2)).toBe(true);
    expect(containsPos(moves, 1, 1)).toBe(true);
    expect(containsPos(moves, 0, 0)).toBe(true);
    // NE diagonal
    expect(containsPos(moves, 3, 5)).toBe(true);
    expect(containsPos(moves, 2, 6)).toBe(true);
    expect(containsPos(moves, 1, 7)).toBe(true);
    // SW diagonal
    expect(containsPos(moves, 5, 3)).toBe(true);
    expect(containsPos(moves, 6, 2)).toBe(true);
    expect(containsPos(moves, 7, 1)).toBe(true);
    // SE diagonal
    expect(containsPos(moves, 5, 5)).toBe(true);
    expect(containsPos(moves, 6, 6)).toBe(true);
    expect(containsPos(moves, 7, 7)).toBe(true);
  });

  it('Bishop is blocked by own pieces', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'bishop', 'white');
    place(board, 2, 2, 'pawn', 'white'); // blocks NW diagonal
    const piece: Piece = { type: 'bishop', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    expect(containsPos(moves, 3, 3)).toBe(true);  // square before blocker is reachable
    expect(containsPos(moves, 2, 2)).toBe(false); // blocked by own piece
    expect(containsPos(moves, 1, 1)).toBe(false); // behind blocker
    expect(containsPos(moves, 0, 0)).toBe(false); // behind blocker
  });

  it('Bishop can capture enemy piece but cannot move past it', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'bishop', 'white');
    place(board, 2, 2, 'pawn', 'black'); // enemy on diagonal
    const piece: Piece = { type: 'bishop', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    expect(containsPos(moves, 3, 3)).toBe(true);
    expect(containsPos(moves, 2, 2)).toBe(true); // can capture
    expect(containsPos(moves, 1, 1)).toBe(false); // cannot go past
    expect(containsPos(moves, 0, 0)).toBe(false);
  });

  it('Bishop does not move in straight lines', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'bishop', 'white');
    const piece: Piece = { type: 'bishop', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    expect(containsPos(moves, 4, 5)).toBe(false);
    expect(containsPos(moves, 4, 3)).toBe(false);
    expect(containsPos(moves, 3, 4)).toBe(false);
    expect(containsPos(moves, 5, 4)).toBe(false);
  });
});

// ============================================================
// ROOK TESTS
// ============================================================
describe('Rook move generation', () => {
  it('Rook moves horizontally and vertically', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'rook', 'white');
    const piece: Piece = { type: 'rook', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    // All in row 4
    for (let c = 0; c < 8; c++) {
      if (c !== 4) expect(containsPos(moves, 4, c)).toBe(true);
    }
    // All in col 4
    for (let r = 0; r < 8; r++) {
      if (r !== 4) expect(containsPos(moves, r, 4)).toBe(true);
    }
    expect(moves.length).toBe(14);
  });

  it('Rook is blocked by own pieces', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'rook', 'white');
    place(board, 4, 6, 'pawn', 'white'); // blocks rightward at col 6
    const piece: Piece = { type: 'rook', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    expect(containsPos(moves, 4, 5)).toBe(true);
    expect(containsPos(moves, 4, 6)).toBe(false);
    expect(containsPos(moves, 4, 7)).toBe(false);
  });

  it('Rook can capture enemy piece but not move past it', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'rook', 'white');
    place(board, 4, 6, 'pawn', 'black'); // enemy
    const piece: Piece = { type: 'rook', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    expect(containsPos(moves, 4, 5)).toBe(true);
    expect(containsPos(moves, 4, 6)).toBe(true); // capture
    expect(containsPos(moves, 4, 7)).toBe(false); // past enemy
  });

  it('Rook does not move diagonally', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'rook', 'white');
    const piece: Piece = { type: 'rook', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    expect(containsPos(moves, 3, 3)).toBe(false);
    expect(containsPos(moves, 5, 5)).toBe(false);
    expect(containsPos(moves, 3, 5)).toBe(false);
    expect(containsPos(moves, 5, 3)).toBe(false);
  });
});

// ============================================================
// QUEEN TESTS
// ============================================================
describe('Queen move generation', () => {
  it('Queen combines bishop and rook moves', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'queen', 'white');
    const piece: Piece = { type: 'queen', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    // Rook-like moves
    expect(containsPos(moves, 4, 0)).toBe(true);
    expect(containsPos(moves, 4, 7)).toBe(true);
    expect(containsPos(moves, 0, 4)).toBe(true);
    expect(containsPos(moves, 7, 4)).toBe(true);
    // Bishop-like moves
    expect(containsPos(moves, 0, 0)).toBe(true);
    expect(containsPos(moves, 1, 7)).toBe(true);
    expect(containsPos(moves, 7, 1)).toBe(true);
    expect(containsPos(moves, 7, 7)).toBe(true);
  });

  it('Queen in center has 27 moves on empty board', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'queen', 'white');
    const piece: Piece = { type: 'queen', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    expect(moves.length).toBe(27);
  });

  it('Queen is blocked in all directions by own pieces', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'queen', 'white');
    // Block all 8 directions one step away
    place(board, 3, 3, 'pawn', 'white');
    place(board, 3, 4, 'pawn', 'white');
    place(board, 3, 5, 'pawn', 'white');
    place(board, 4, 3, 'pawn', 'white');
    place(board, 4, 5, 'pawn', 'white');
    place(board, 5, 3, 'pawn', 'white');
    place(board, 5, 4, 'pawn', 'white');
    place(board, 5, 5, 'pawn', 'white');
    const piece: Piece = { type: 'queen', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    expect(moves.length).toBe(0);
  });
});

// ============================================================
// KING TESTS
// ============================================================
describe('King move generation', () => {
  it('King moves one square in any direction', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'king', 'white');
    const piece: Piece = { type: 'king', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    const expected: [number, number][] = [
      [3, 3], [3, 4], [3, 5],
      [4, 3],         [4, 5],
      [5, 3], [5, 4], [5, 5]
    ];
    for (const [r, c] of expected) {
      expect(containsPos(moves, r, c)).toBe(true);
    }
    expect(moves.length).toBe(8);
  });

  it('King in corner has only 3 moves', () => {
    const board = emptyBoard();
    place(board, 0, 0, 'king', 'white');
    const piece: Piece = { type: 'king', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 0, col: 0 }, piece);
    expect(moves.length).toBe(3);
    expect(containsPos(moves, 0, 1)).toBe(true);
    expect(containsPos(moves, 1, 0)).toBe(true);
    expect(containsPos(moves, 1, 1)).toBe(true);
  });

  it('King cannot move to square occupied by own piece', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'king', 'white');
    place(board, 3, 4, 'pawn', 'white');
    const piece: Piece = { type: 'king', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    expect(containsPos(moves, 3, 4)).toBe(false);
  });

  it('King can capture enemy piece adjacent to it', () => {
    const board = emptyBoard();
    place(board, 4, 4, 'king', 'white');
    place(board, 3, 4, 'pawn', 'black');
    const piece: Piece = { type: 'king', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, piece);
    expect(containsPos(moves, 3, 4)).toBe(true);
  });
});

// ============================================================
// EN PASSANT TESTS
// ============================================================
describe('En passant move generation', () => {
  it('White pawn can capture en passant when target is set', () => {
    const board = emptyBoard();
    // White pawn at row 3, col 4 (has advanced)
    place(board, 3, 4, 'pawn', 'white');
    // Black pawn just moved two squares, landing at row 3, col 5; en passant target = row 2, col 5
    place(board, 3, 5, 'pawn', 'black');
    const gs = makeGameState(
      board,
      'white',
      { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      { row: 2, col: 5 }
    );
    const moves = getEnPassantMoves(gs, { row: 3, col: 4 });
    expect(moves.length).toBeGreaterThan(0);
    const epMove = moves.find(m => m.moveType === MoveType.EnPassant);
    expect(epMove).toBeDefined();
    expect(epMove?.to.row).toBe(2);
    expect(epMove?.to.col).toBe(5);
  });

  it('Black pawn can capture en passant when target is set', () => {
    const board = emptyBoard();
    // Black pawn at row 4, col 4
    place(board, 4, 4, 'pawn', 'black');
    // White pawn just moved two squares landing at row 4, col 3; en passant target = row 5, col 3
    place(board, 4, 3, 'pawn', 'white');
    const gs = makeGameState(
      board,
      'black',
      { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      { row: 5, col: 3 }
    );
    const moves = getEnPassantMoves(gs, { row: 4, col: 4 });
    expect(moves.length).toBeGreaterThan(0);
    const epMove = moves.find(m => m.moveType === MoveType.EnPassant);
    expect(epMove).toBeDefined();
    expect(epMove?.to.row).toBe(5);
    expect(epMove?.to.col).toBe(3);
  });

  it('No en passant when enPassantTarget is null', () => {
    const board = emptyBoard();
    place(board, 3, 4, 'pawn', 'white');
    place(board, 3, 5, 'pawn', 'black');
    const gs = makeGameState(
      board,
      'white',
      { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      null
    );
    const moves = getEnPassantMoves(gs, { row: 3, col: 4 });
    expect(moves.filter(m => m.moveType === MoveType.EnPassant)).toHaveLength(0);
  });

  it('Non-pawn piece returns no en passant moves', () => {
    const board = emptyBoard();
    place(board, 3, 4, 'rook', 'white');
    const gs = makeGameState(
      board,
      'white',
      { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      { row: 2, col: 5 }
    );
    const moves = getEnPassantMoves(gs, { row: 3, col: 4 });
    expect(moves.filter(m => m.moveType === MoveType.EnPassant)).toHaveLength(0);
  });

  it('En passant only possible from adjacent column', () => {
    const board = emptyBoard();
    // White pawn at col 2, en passant target at col 5 (not adjacent)
    place(board, 3, 2, 'pawn', 'white');
    const gs = makeGameState(
      board,
      'white',
      { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      { row: 2, col: 5 }
    );
    const moves = getEnPassantMoves(gs, { row: 3, col: 2 });
    expect(moves.filter(m => m.moveType === MoveType.EnPassant)).toHaveLength(0);
  });
});

// ============================================================
// CASTLING TESTS
// ============================================================
describe('Castling move generation', () => {
  it('White kingside castling available when rights intact and path clear', () => {
    const board = emptyBoard();
    place(board, 7, 4, 'king', 'white');
    place(board, 7, 7, 'rook', 'white');
    const gs = makeGameState(
      board,
      'white',
      { whiteKingside: true, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      null
    );
    const moves = getCastlingMoves(gs);
    const castleMove = moves.find(m => m.moveType === MoveType.Castling && m.to.col === 6);
    expect(castleMove).toBeDefined();
  });

  it('White queenside castling available when rights intact and path clear', () => {
    const board = emptyBoard();
    place(board, 7, 4, 'king', 'white');
    place(board, 7, 0, 'rook', 'white');
    const gs = makeGameState(
      board,
      'white',
      { whiteKingside: false, whiteQueenside: true, blackKingside: false, blackQueenside: false },
      null
    );
    const moves = getCastlingMoves(gs);
    const castleMove = moves.find(m => m.moveType === MoveType.Castling && m.to.col === 2);
    expect(castleMove).toBeDefined();
  });

  it('Black kingside castling available when rights intact and path clear', () => {
    const board = emptyBoard();
    place(board, 0, 4, 'king', 'black');
    place(board, 0, 7, 'rook', 'black');
    const gs = makeGameState(
      board,
      'black',
      { whiteKingside: false, whiteQueenside: false, blackKingside: true, blackQueenside: false },
      null
    );
    const moves = getCastlingMoves(gs);
    const castleMove = moves.find(m => m.moveType === MoveType.Castling && m.to.col === 6);
    expect(castleMove).toBeDefined();
  });

  it('Black queenside castling available when rights intact and path clear', () => {
    const board = emptyBoard();
    place(board, 0, 4, 'king', 'black');
    place(board, 0, 0, 'rook', 'black');
    const gs = makeGameState(
      board,
      'black',
      { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: true },
      null
    );
    const moves = getCastlingMoves(gs);
    const castleMove = moves.find(m => m.moveType === MoveType.Castling && m.to.col === 2);
    expect(castleMove).toBeDefined();
  });

  it('Castling not available when path is blocked', () => {
    const board = emptyBoard();
    place(board, 7, 4, 'king', 'white');
    place(board, 7, 7, 'rook', 'white');
    place(board, 7, 6, 'bishop', 'white'); // blocks kingside path
    const gs = makeGameState(
      board,
      'white',
      { whiteKingside: true, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      null
    );
    const moves = getCastlingMoves(gs);
    const castleMove = moves.find(m => m.moveType === MoveType.Castling && m.to.col === 6);
    expect(castleMove).toBeUndefined();
  });

  it('Castling not available when castling rights are lost', () => {
    const board = emptyBoard();
    place(board, 7, 4, 'king', 'white');
    place(board, 7, 7, 'rook', 'white');
    const gs = makeGameState(
      board,
      'white',
      { whiteKingside: false, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      null
    );
    const moves = getCastlingMoves(gs);
    const castleMove = moves.find(m => m.moveType === MoveType.Castling);
    expect(castleMove).toBeUndefined();
  });

  it('Castling not available when king is in check', () => {
    const board = emptyBoard();
    place(board, 7, 4, 'king', 'white');
    place(board, 7, 7, 'rook', 'white');
    // Enemy rook attacks king's current position
    place(board, 0, 4, 'rook', 'black');
    const gs = makeGameState(
      board,
      'white',
      { whiteKingside: true, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      null
    );
    const moves = getCastlingMoves(gs);
    const castleMove = moves.find(m => m.moveType === MoveType.Castling && m.to.col === 6);
    expect(castleMove).toBeUndefined();
  });

  it('Castling not available when king passes through attacked square', () => {
    const board = emptyBoard();
    place(board, 7, 4, 'king', 'white');
    place(board, 7, 7, 'rook', 'white');
    // Enemy rook attacks f1 (row 7, col 5) — king passes through it on kingside castle
    place(board, 0, 5, 'rook', 'black');
    const gs = makeGameState(
      board,
      'white',
      { whiteKingside: true, whiteQueenside: false, blackKingside: false, blackQueenside: false },
      null
    );
    const moves = getCastlingMoves(gs);
    const castleMove = moves.find(m => m.moveType === MoveType.Castling && m.to.col === 6);
    expect(castleMove).toBeUndefined();
  });
});

// ============================================================
// PROMOTION TESTS
// ============================================================
describe('Promotion detection', () => {
  it('White pawn reaching row 0 is a promotion move', () => {
    const piece: Piece = { type: 'pawn', color: 'white' };
    expect(isPromotionMove(piece, { row: 0, col: 4 })).toBe(true);
  });

  it('White pawn not at row 0 is not a promotion', () => {
    const piece: Piece = { type: 'pawn', color: 'white' };
    expect(isPromotionMove(piece, { row: 1, col: 4 })).toBe(false);
    expect(isPromotionMove(piece, { row: 6, col: 4 })).toBe(false);
  });

  it('Black pawn reaching row 7 is a promotion move', () => {
    const piece: Piece = { type: 'pawn', color: 'black' };
    expect(isPromotionMove(piece, { row: 7, col: 4 })).toBe(true);
  });

  it('Black pawn not at row 7 is not a promotion', () => {
    const piece: Piece = { type: 'pawn', color: 'black' };
    expect(isPromotionMove(piece, { row: 6, col: 4 })).toBe(false);
    expect(isPromotionMove(piece, { row: 1, col: 4 })).toBe(false);
  });

  it('Non-pawn piece is never a promotion', () => {
    const queen: Piece = { type: 'queen', color: 'white' };
    expect(isPromotionMove(queen, { row: 0, col: 4 })).toBe(false);
    const rook: Piece = { type: 'rook', color: 'black' };
    expect(isPromotionMove(rook, { row: 7, col: 4 })).toBe(false);
  });

  it('Pawn move generator includes positions that trigger promotion for white', () => {
    const board = emptyBoard();
    // White pawn one step from promotion
    place(board, 1, 4, 'pawn', 'white');
    const piece: Piece = { type: 'pawn', color: 'white' };
    const moves = getPseudoLegalMoves(board, { row: 1, col: 4 }, piece);
    // Should be able to move to row 0
    expect(containsPos(moves, 0, 4)).toBe(true);
    expect(isPromotionMove(piece, { row: 0, col: 4 })).toBe(true);
  });

  it('Pawn move generator includes positions that trigger promotion for black', () => {
    const board = emptyBoard();
    // Black pawn one step from promotion
    place(board, 6, 4, 'pawn', 'black');
    const piece: Piece = { type: 'pawn', color: 'black' };
    const moves = getPseudoLegalMoves(board, { row: 6, col: 4 }, piece);
    // Should be able to move to row 7
    expect(containsPos(moves, 7, 4)).toBe(true);
    expect(isPromotionMove(piece, { row: 7, col: 4 })).toBe(true);
  });
});

// ============================================================
// INITIAL BOARD SETUP TESTS
// ============================================================
describe('Initial board setup', () => {
  it('createInitialBoard places all pieces correctly', () => {
    const board = createInitialBoard();
    // Black pieces at rows 0-1
    expect(board[0][0]).toEqual({ type: 'rook', color: 'black' });
    expect(board[0][1]).toEqual({ type: 'knight', color: 'black' });
    expect(board[0][2]).toEqual({ type: 'bishop', color: 'black' });
    expect(board[0][3]).toEqual({ type: 'queen', color: 'black' });
    expect(board[0][4]).toEqual({ type: 'king', color: 'black' });
    expect(board[0][5]).toEqual({ type: 'bishop', color: 'black' });
    expect(board[0][6]).toEqual({ type: 'knight', color: 'black' });
    expect(board[0][7]).toEqual({ type: 'rook', color: 'black' });
    for (let c = 0; c < 8; c++) {
      expect(board[1][c]).toEqual({ type: 'pawn', color: 'black' });
    }
    // White pieces at rows 6-7
    for (let c = 0; c < 8; c++) {
      expect(board[6][c]).toEqual({ type: 'pawn', color: 'white' });
    }
    expect(board[7][0]).toEqual({ type: 'rook', color: 'white' });
    expect(board[7][1]).toEqual({ type: 'knight', color: 'white' });
    expect(board[7][2]).toEqual({ type: 'bishop', color: 'white' });
    expect(board[7][3]).toEqual({ type: 'queen', color: 'white' });
    expect(board[7][4]).toEqual({ type: 'king', color: 'white' });
    expect(board[7][5]).toEqual({ type: 'bishop', color: 'white' });
    expect(board[7][6]).toEqual({ type: 'knight', color: 'white' });
    expect(board[7][7]).toEqual({ type: 'rook', color: 'white' });
    // Middle rows empty
    for (let r = 2; r <= 5; r++) {
      for (let c = 0; c < 8; c++) {
        expect(board[r][c]).toBeNull();
      }
    }
  });

  it('createInitialGameState sets correct initial turn and status', () => {
    const gs = createInitialGameState();
    expect(gs.currentTurn).toBe('white');
    expect(gs.status).toBe(GameStatus.Active);
    expect(gs.enPassantTarget).toBeNull();
    expect(gs.moveHistory).toHaveLength(0);
    expect(gs.castlingRights).toEqual({
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true
    });
  });
});