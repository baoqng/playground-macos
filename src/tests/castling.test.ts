// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { Color, PieceType } from '../types';
import type { GameState, Board, Piece, Position, Move, CastlingRights } from '../types';
import { createInitialGameState, cloneBoard, setPieceAt, getPieceAt } from '../board';
import { getCastlingMoves } from '../moveGenSpecial';
import { applyMove } from '../gameLogic';

// Helper: create an empty board (8x8 of null)
function createEmptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

// Helper: build a minimal GameState with given board and castling rights
function makeState(
  board: Board,
  currentTurn: Color,
  castlingRights: CastlingRights,
  enPassantTarget: Position | null = null
): GameState {
  return {
    board,
    currentTurn,
    castlingRights,
    enPassantTarget,
    moveHistory: [],
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
  };
}

// Helper: place a piece on the board
function place(board: Board, row: number, col: number, type: PieceType, color: Color): void {
  setPieceAt(board, { row, col }, { type, color });
}

// Helper: clear a square
function clear(board: Board, row: number, col: number): void {
  setPieceAt(board, { row, col }, null);
}

// Helper: check if a move array contains a castling move to a given target
function hasCastlingMoveTo(moves: Move[], toRow: number, toCol: number): boolean {
  return moves.some(
    (m) => m.isCastling === true && m.to.row === toRow && m.to.col === toCol
  );
}

// ─── WHITE KINGSIDE CASTLING ─────────────────────────────────────────────────

describe('White Kingside Castling', () => {
  it('allows white kingside castling when path is clear and rights are intact', () => {
    const board = createEmptyBoard();
    // White back rank: row 7
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 7, PieceType.Rook, Color.White);
    // f1(col5) and g1(col6) are empty

    const state = makeState(board, Color.White, {
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 7, 6)).toBe(true);
  });

  it('applies white kingside castling: king to g1, rook to f1', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 7, PieceType.Rook, Color.White);

    const state = makeState(board, Color.White, {
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 6 && m.to.row === 7);
    expect(castleMove).toBeDefined();

    const newState = applyMove(state, castleMove!);
    expect(getPieceAt(newState.board, { row: 7, col: 6 })).toEqual({ type: PieceType.King, color: Color.White });
    expect(getPieceAt(newState.board, { row: 7, col: 5 })).toEqual({ type: PieceType.Rook, color: Color.White });
    expect(getPieceAt(newState.board, { row: 7, col: 4 })).toBeNull();
    expect(getPieceAt(newState.board, { row: 7, col: 7 })).toBeNull();
  });

  it('removes white castling rights after castling', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 7, PieceType.Rook, Color.White);

    const state = makeState(board, Color.White, {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 6 && m.to.row === 7);
    expect(castleMove).toBeDefined();

    const newState = applyMove(state, castleMove!);
    expect(newState.castlingRights.whiteKingside).toBe(false);
    expect(newState.castlingRights.whiteQueenside).toBe(false);
  });
});

// ─── WHITE QUEENSIDE CASTLING ────────────────────────────────────────────────

describe('White Queenside Castling', () => {
  it('allows white queenside castling when path is clear and rights are intact', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 0, PieceType.Rook, Color.White);
    // b1(col1), c1(col2), d1(col3) are empty

    const state = makeState(board, Color.White, {
      whiteKingside: false,
      whiteQueenside: true,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 7, 2)).toBe(true);
  });

  it('applies white queenside castling: king to c1, rook to d1', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 0, PieceType.Rook, Color.White);

    const state = makeState(board, Color.White, {
      whiteKingside: false,
      whiteQueenside: true,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 2 && m.to.row === 7);
    expect(castleMove).toBeDefined();

    const newState = applyMove(state, castleMove!);
    expect(getPieceAt(newState.board, { row: 7, col: 2 })).toEqual({ type: PieceType.King, color: Color.White });
    expect(getPieceAt(newState.board, { row: 7, col: 3 })).toEqual({ type: PieceType.Rook, color: Color.White });
    expect(getPieceAt(newState.board, { row: 7, col: 4 })).toBeNull();
    expect(getPieceAt(newState.board, { row: 7, col: 0 })).toBeNull();
  });
});

// ─── BLACK KINGSIDE CASTLING ─────────────────────────────────────────────────

describe('Black Kingside Castling', () => {
  it('allows black kingside castling when path is clear and rights are intact', () => {
    const board = createEmptyBoard();
    // Black back rank: row 0
    place(board, 0, 4, PieceType.King, Color.Black);
    place(board, 0, 7, PieceType.Rook, Color.Black);
    // f8(col5) and g8(col6) are empty

    const state = makeState(board, Color.Black, {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: true,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 0, 6)).toBe(true);
  });

  it('applies black kingside castling: king to g8, rook to f8', () => {
    const board = createEmptyBoard();
    place(board, 0, 4, PieceType.King, Color.Black);
    place(board, 0, 7, PieceType.Rook, Color.Black);

    const state = makeState(board, Color.Black, {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: true,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 6 && m.to.row === 0);
    expect(castleMove).toBeDefined();

    const newState = applyMove(state, castleMove!);
    expect(getPieceAt(newState.board, { row: 0, col: 6 })).toEqual({ type: PieceType.King, color: Color.Black });
    expect(getPieceAt(newState.board, { row: 0, col: 5 })).toEqual({ type: PieceType.Rook, color: Color.Black });
    expect(getPieceAt(newState.board, { row: 0, col: 4 })).toBeNull();
    expect(getPieceAt(newState.board, { row: 0, col: 7 })).toBeNull();
  });

  it('removes black castling rights after castling', () => {
    const board = createEmptyBoard();
    place(board, 0, 4, PieceType.King, Color.Black);
    place(board, 0, 7, PieceType.Rook, Color.Black);

    const state = makeState(board, Color.Black, {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: true,
      blackQueenside: true,
    });

    const moves = getCastlingMoves(state);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 6 && m.to.row === 0);
    expect(castleMove).toBeDefined();

    const newState = applyMove(state, castleMove!);
    expect(newState.castlingRights.blackKingside).toBe(false);
    expect(newState.castlingRights.blackQueenside).toBe(false);
  });
});

// ─── BLACK QUEENSIDE CASTLING ────────────────────────────────────────────────

describe('Black Queenside Castling', () => {
  it('allows black queenside castling when path is clear and rights are intact', () => {
    const board = createEmptyBoard();
    place(board, 0, 4, PieceType.King, Color.Black);
    place(board, 0, 0, PieceType.Rook, Color.Black);

    const state = makeState(board, Color.Black, {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: true,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 0, 2)).toBe(true);
  });

  it('applies black queenside castling: king to c8, rook to d8', () => {
    const board = createEmptyBoard();
    place(board, 0, 4, PieceType.King, Color.Black);
    place(board, 0, 0, PieceType.Rook, Color.Black);

    const state = makeState(board, Color.Black, {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: true,
    });

    const moves = getCastlingMoves(state);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 2 && m.to.row === 0);
    expect(castleMove).toBeDefined();

    const newState = applyMove(state, castleMove!);
    expect(getPieceAt(newState.board, { row: 0, col: 2 })).toEqual({ type: PieceType.King, color: Color.Black });
    expect(getPieceAt(newState.board, { row: 0, col: 3 })).toEqual({ type: PieceType.Rook, color: Color.Black });
    expect(getPieceAt(newState.board, { row: 0, col: 4 })).toBeNull();
    expect(getPieceAt(newState.board, { row: 0, col: 0 })).toBeNull();
  });
});

// ─── CASTLING BLOCKED BY PIECES ─────────────────────────────────────────────

describe('Castling blocked by pieces between king and rook', () => {
  it('disallows white kingside castling when bishop is on f1 (col 5)', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 7, PieceType.Rook, Color.White);
    place(board, 7, 5, PieceType.Bishop, Color.White); // blocks f1

    const state = makeState(board, Color.White, {
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 7, 6)).toBe(false);
  });

  it('disallows white kingside castling when knight is on g1 (col 6)', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 7, PieceType.Rook, Color.White);
    place(board, 7, 6, PieceType.Knight, Color.White); // blocks g1

    const state = makeState(board, Color.White, {
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 7, 6)).toBe(false);
  });

  it('disallows white queenside castling when queen is on d1 (col 3)', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 0, PieceType.Rook, Color.White);
    place(board, 7, 3, PieceType.Queen, Color.White); // blocks d1

    const state = makeState(board, Color.White, {
      whiteKingside: false,
      whiteQueenside: true,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 7, 2)).toBe(false);
  });

  it('disallows white queenside castling when bishop is on c1 (col 2)', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 0, PieceType.Rook, Color.White);
    place(board, 7, 2, PieceType.Bishop, Color.White); // blocks c1

    const state = makeState(board, Color.White, {
      whiteKingside: false,
      whiteQueenside: true,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 7, 2)).toBe(false);
  });

  it('disallows white queenside castling when knight is on b1 (col 1)', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 0, PieceType.Rook, Color.White);
    place(board, 7, 1, PieceType.Knight, Color.White); // blocks b1

    const state = makeState(board, Color.White, {
      whiteKingside: false,
      whiteQueenside: true,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 7, 2)).toBe(false);
  });

  it('disallows black kingside castling when bishop blocks f8 (col 5)', () => {
    const board = createEmptyBoard();
    place(board, 0, 4, PieceType.King, Color.Black);
    place(board, 0, 7, PieceType.Rook, Color.Black);
    place(board, 0, 5, PieceType.Bishop, Color.Black);

    const state = makeState(board, Color.Black, {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: true,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 0, 6)).toBe(false);
  });

  it('disallows black queenside castling when queen blocks d8 (col 3)', () => {
    const board = createEmptyBoard();
    place(board, 0, 4, PieceType.King, Color.Black);
    place(board, 0, 0, PieceType.Rook, Color.Black);
    place(board, 0, 3, PieceType.Queen, Color.Black);

    const state = makeState(board, Color.Black, {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: true,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 0, 2)).toBe(false);
  });
});

// ─── CASTLING RIGHTS LOST AFTER KING MOVE ───────────────────────────────────

describe('Castling rights lost after king move', () => {
  it('white loses both castling rights after king moves', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 0, PieceType.Rook, Color.White);
    place(board, 7, 7, PieceType.Rook, Color.White);
    // Add a black king so the board is valid
    place(board, 0, 4, PieceType.King, Color.Black);

    const state = makeState(board, Color.White, {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: false,
      blackQueenside: false,
    });

    const kingMove: Move = {
      from: { row: 7, col: 4 },
      to: { row: 7, col: 3 },
      piece: { type: PieceType.King, color: Color.White },
      isCastling: false,
    };

    const newState = applyMove(state, kingMove);
    expect(newState.castlingRights.whiteKingside).toBe(false);
    expect(newState.castlingRights.whiteQueenside).toBe(false);
  });

  it('black loses both castling rights after king moves', () => {
    const board = createEmptyBoard();
    place(board, 0, 4, PieceType.King, Color.Black);
    place(board, 0, 0, PieceType.Rook, Color.Black);
    place(board, 0, 7, PieceType.Rook, Color.Black);
    place(board, 7, 4, PieceType.King, Color.White);

    const state = makeState(board, Color.Black, {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: true,
      blackQueenside: true,
    });

    const kingMove: Move = {
      from: { row: 0, col: 4 },
      to: { row: 0, col: 3 },
      piece: { type: PieceType.King, color: Color.Black },
      isCastling: false,
    };

    const newState = applyMove(state, kingMove);
    expect(newState.castlingRights.blackKingside).toBe(false);
    expect(newState.castlingRights.blackQueenside).toBe(false);
  });

  it('getCastlingMoves returns no castling moves when rights are false', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 7, PieceType.Rook, Color.White);
    place(board, 7, 0, PieceType.Rook, Color.White);

    const state = makeState(board, Color.White, {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    const castlingMoves = moves.filter((m) => m.isCastling);
    expect(castlingMoves.length).toBe(0);
  });
});

// ─── CASTLING RIGHTS LOST AFTER ROOK MOVE ───────────────────────────────────

describe('Castling rights lost after rook move', () => {
  it('white loses kingside castling right after kingside rook moves', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 7, PieceType.Rook, Color.White);
    place(board, 7, 0, PieceType.Rook, Color.White);
    place(board, 0, 4, PieceType.King, Color.Black);

    const state = makeState(board, Color.White, {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: false,
      blackQueenside: false,
    });

    // Move the h1 rook (col 7) to h2 (row 6)
    const rookMove: Move = {
      from: { row: 7, col: 7 },
      to: { row: 6, col: 7 },
      piece: { type: PieceType.Rook, color: Color.White },
    };

    const newState = applyMove(state, rookMove);
    expect(newState.castlingRights.whiteKingside).toBe(false);
    // Queenside should be unaffected
    expect(newState.castlingRights.whiteQueenside).toBe(true);
  });

  it('white loses queenside castling right after queenside rook moves', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 7, PieceType.Rook, Color.White);
    place(board, 7, 0, PieceType.Rook, Color.White);
    place(board, 0, 4, PieceType.King, Color.Black);

    const state = makeState(board, Color.White, {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: false,
      blackQueenside: false,
    });

    // Move the a1 rook (col 0) to a2 (row 6)
    const rookMove: Move = {
      from: { row: 7, col: 0 },
      to: { row: 6, col: 0 },
      piece: { type: PieceType.Rook, color: Color.White },
    };

    const newState = applyMove(state, rookMove);
    expect(newState.castlingRights.whiteQueenside).toBe(false);
    // Kingside should be unaffected
    expect(newState.castlingRights.whiteKingside).toBe(true);
  });

  it('black loses kingside castling right after kingside rook moves', () => {
    const board = createEmptyBoard();
    place(board, 0, 4, PieceType.King, Color.Black);
    place(board, 0, 7, PieceType.Rook, Color.Black);
    place(board, 0, 0, PieceType.Rook, Color.Black);
    place(board, 7, 4, PieceType.King, Color.White);

    const state = makeState(board, Color.Black, {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: true,
      blackQueenside: true,
    });

    // Move the h8 rook (col 7) to h7 (row 1)
    const rookMove: Move = {
      from: { row: 0, col: 7 },
      to: { row: 1, col: 7 },
      piece: { type: PieceType.Rook, color: Color.Black },
    };

    const newState = applyMove(state, rookMove);
    expect(newState.castlingRights.blackKingside).toBe(false);
    expect(newState.castlingRights.blackQueenside).toBe(true);
  });

  it('black loses queenside castling right after queenside rook moves', () => {
    const board = createEmptyBoard();
    place(board, 0, 4, PieceType.King, Color.Black);
    place(board, 0, 7, PieceType.Rook, Color.Black);
    place(board, 0, 0, PieceType.Rook, Color.Black);
    place(board, 7, 4, PieceType.King, Color.White);

    const state = makeState(board, Color.Black, {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: true,
      blackQueenside: true,
    });

    // Move the a8 rook (col 0) to a7 (row 1)
    const rookMove: Move = {
      from: { row: 0, col: 0 },
      to: { row: 1, col: 0 },
      piece: { type: PieceType.Rook, color: Color.Black },
    };

    const newState = applyMove(state, rookMove);
    expect(newState.castlingRights.blackQueenside).toBe(false);
    expect(newState.castlingRights.blackKingside).toBe(true);
  });
});

// ─── CASTLING THROUGH CHECK ──────────────────────────────────────────────────

describe('Castling through check is disallowed', () => {
  it('disallows white kingside castling when king is in check', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 7, PieceType.Rook, Color.White);
    // Black rook attacks e1 (king's current square)
    place(board, 0, 4, PieceType.Rook, Color.Black);
    place(board, 0, 7, PieceType.King, Color.Black);

    const state = makeState(board, Color.White, {
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 7, 6)).toBe(false);
  });

  it('disallows white kingside castling when king passes through attacked f1 (col 5)', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 7, PieceType.Rook, Color.White);
    // Black rook attacks f1 (col 5) — the square the king passes through
    place(board, 0, 5, PieceType.Rook, Color.Black);
    place(board, 0, 7, PieceType.King, Color.Black);

    const state = makeState(board, Color.White, {
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 7, 6)).toBe(false);
  });

  it('disallows white kingside castling when destination g1 (col 6) is attacked', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 7, PieceType.Rook, Color.White);
    // Black rook attacks g1 (col 6) — the king's destination
    place(board, 0, 6, PieceType.Rook, Color.Black);
    place(board, 0, 0, PieceType.King, Color.Black);

    const state = makeState(board, Color.White, {
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 7, 6)).toBe(false);
  });

  it('disallows white queenside castling when king passes through attacked d1 (col 3)', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 0, PieceType.Rook, Color.White);
    // Black rook attacks d1 (col 3) — the square the king passes through
    place(board, 0, 3, PieceType.Rook, Color.Black);
    place(board, 0, 7, PieceType.King, Color.Black);

    const state = makeState(board, Color.White, {
      whiteKingside: false,
      whiteQueenside: true,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 7, 2)).toBe(false);
  });

  it('disallows white queenside castling when destination c1 (col 2) is attacked', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 0, PieceType.Rook, Color.White);
    // Black rook attacks c1 (col 2) — the king's destination
    place(board, 0, 2, PieceType.Rook, Color.Black);
    place(board, 0, 7, PieceType.King, Color.Black);

    const state = makeState(board, Color.White, {
      whiteKingside: false,
      whiteQueenside: true,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 7, 2)).toBe(false);
  });

  it('disallows black kingside castling when king passes through attacked f8 (col 5)', () => {
    const board = createEmptyBoard();
    place(board, 0, 4, PieceType.King, Color.Black);
    place(board, 0, 7, PieceType.Rook, Color.Black);
    // White rook attacks f8 (col 5)
    place(board, 7, 5, PieceType.Rook, Color.White);
    place(board, 7, 4, PieceType.King, Color.White);

    const state = makeState(board, Color.Black, {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: true,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 0, 6)).toBe(false);
  });

  it('disallows black queenside castling when king passes through attacked d8 (col 3)', () => {
    const board = createEmptyBoard();
    place(board, 0, 4, PieceType.King, Color.Black);
    place(board, 0, 0, PieceType.Rook, Color.Black);
    // White rook attacks d8 (col 3)
    place(board, 7, 3, PieceType.Rook, Color.White);
    place(board, 7, 4, PieceType.King, Color.White);

    const state = makeState(board, Color.Black, {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: true,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 0, 2)).toBe(false);
  });

  it('allows castling when an unrelated square is attacked but not the king path', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 7, PieceType.Rook, Color.White);
    // Black rook attacks a1 (col 0) — irrelevant to kingside castling
    place(board, 0, 0, PieceType.Rook, Color.Black);
    place(board, 0, 7, PieceType.King, Color.Black);

    const state = makeState(board, Color.White, {
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 7, 6)).toBe(true);
  });
});

// ─── INTEGRATION: FULL GAME STATE CASTLING ───────────────────────────────────

describe('Castling integration with full game state', () => {
  it('initial board state has correct castling rights', () => {
    const state = createInitialGameState();
    expect(state.castlingRights.whiteKingside).toBe(true);
    expect(state.castlingRights.whiteQueenside).toBe(true);
    expect(state.castlingRights.blackKingside).toBe(true);
    expect(state.castlingRights.blackQueenside).toBe(true);
  });

  it('initial board does not allow castling (pieces in the way)', () => {
    const state = createInitialGameState();
    const moves = getCastlingMoves(state);
    // All castling moves should be blocked due to pieces on initial board
    expect(hasCastlingMoveTo(moves, 7, 6)).toBe(false);
    expect(hasCastlingMoveTo(moves, 7, 2)).toBe(false);
  });

  it('castling not possible when rook is absent (rights say true but rook missing)', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    // No rook on h1
    place(board, 0, 4, PieceType.King, Color.Black);

    const state = makeState(board, Color.White, {
      whiteKingside: true, // rights say true, but rook is missing
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    expect(hasCastlingMoveTo(moves, 7, 6)).toBe(false);
  });

  it('after white castles kingside, turn switches to black', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 7, PieceType.Rook, Color.White);
    place(board, 0, 4, PieceType.King, Color.Black);

    const state = makeState(board, Color.White, {
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 6 && m.to.row === 7);
    expect(castleMove).toBeDefined();

    const newState = applyMove(state, castleMove!);
    expect(newState.currentTurn).toBe(Color.Black);
  });

  it('after black castles queenside, turn switches to white', () => {
    const board = createEmptyBoard();
    place(board, 0, 4, PieceType.King, Color.Black);
    place(board, 0, 0, PieceType.Rook, Color.Black);
    place(board, 7, 4, PieceType.King, Color.White);

    const state = makeState(board, Color.Black, {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: true,
    });

    const moves = getCastlingMoves(state);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 2 && m.to.row === 0);
    expect(castleMove).toBeDefined();

    const newState = applyMove(state, castleMove!);
    expect(newState.currentTurn).toBe(Color.White);
  });

  it('castling move is recorded in move history', () => {
    const board = createEmptyBoard();
    place(board, 7, 4, PieceType.King, Color.White);
    place(board, 7, 7, PieceType.Rook, Color.White);
    place(board, 0, 4, PieceType.King, Color.Black);

    const state = makeState(board, Color.White, {
      whiteKingside: true,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    });

    const moves = getCastlingMoves(state);
    const castleMove = moves.find((m) => m.isCastling && m.to.col === 6 && m.to.row === 7);
    expect(castleMove).toBeDefined();

    const newState = applyMove(state, castleMove!);
    expect(newState.moveHistory.length).toBe(1);
    expect(newState.moveHistory[0].isCastling).toBe(true);
  });
});