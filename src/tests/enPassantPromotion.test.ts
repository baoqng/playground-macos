// bloom-deps:
import { describe, it, expect, beforeEach } from 'vitest';

import { Color, PieceType } from '../types';
import type { GameState, Board, Piece, Position, Move } from '../types';
import { createInitialGameState, cloneBoard, getPieceAt, setPieceAt } from '../board';
import { getEnPassantMoves, isPawnPromotion } from '../moveGenSpecial';
import { applyMove } from '../gameLogic';
import { getAllLegalMoves } from '../checkDetection';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function emptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

function makePiece(type: PieceType, color: Color): Piece {
  return { type, color };
}

function baseState(overrides: Partial<GameState> = {}): GameState {
  return {
    board: emptyBoard(),
    currentTurn: Color.White,
    castlingRights: {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    },
    enPassantTarget: null,
    moveHistory: [],
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    ...overrides,
  };
}

// Place kings so the board is legal (required by check-detection logic).
function placeKings(board: Board, whiteKingPos: Position, blackKingPos: Position): void {
  setPieceAt(board, whiteKingPos, makePiece(PieceType.King, Color.White));
  setPieceAt(board, blackKingPos, makePiece(PieceType.King, Color.Black));
}

// ---------------------------------------------------------------------------
// En Passant – White captures Black pawn to the right (col+1)
// ---------------------------------------------------------------------------
describe('En Passant – White captures right', () => {
  let state: GameState;

  beforeEach(() => {
    // Convention: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank).
    // White pawn on row 3, col 4 (rank 5).
    // Black pawn just double-pushed to row 3, col 5 → enPassantTarget = { row: 2, col: 5 }.
    const board = emptyBoard();
    placeKings(board, { row: 7, col: 4 }, { row: 0, col: 4 });
    setPieceAt(board, { row: 3, col: 4 }, makePiece(PieceType.Pawn, Color.White));
    setPieceAt(board, { row: 3, col: 5 }, makePiece(PieceType.Pawn, Color.Black));

    state = baseState({
      board,
      currentTurn: Color.White,
      enPassantTarget: { row: 2, col: 5 },
    });
  });

  it('detects en passant move to the right', () => {
    const epMoves = getEnPassantMoves(state, { row: 3, col: 4 });
    expect(epMoves.length).toBeGreaterThanOrEqual(1);
    const ep = epMoves.find(
      (m: Move) => m.to.row === 2 && m.to.col === 5
    );
    expect(ep).toBeDefined();
    expect(ep?.isEnPassant).toBe(true);
  });

  it('applies en passant: white pawn moves diagonally and black pawn is removed', () => {
    const epMoves = getEnPassantMoves(state, { row: 3, col: 4 });
    const ep = epMoves.find((m: Move) => m.to.row === 2 && m.to.col === 5);
    if (ep === undefined) throw new Error('Expected en passant move not found');

    const newState = applyMove(state, ep);

    // White pawn arrives at destination
    const arrivedPiece = getPieceAt(newState.board, { row: 2, col: 5 });
    expect(arrivedPiece).not.toBeNull();
    expect(arrivedPiece?.type).toBe(PieceType.Pawn);
    expect(arrivedPiece?.color).toBe(Color.White);

    // White pawn vacated its origin
    expect(getPieceAt(newState.board, { row: 3, col: 4 })).toBeNull();

    // Black pawn was captured (en passant square, same row as attacker)
    expect(getPieceAt(newState.board, { row: 3, col: 5 })).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// En Passant – White captures Black pawn to the left (col-1)
// ---------------------------------------------------------------------------
describe('En Passant – White captures left', () => {
  let state: GameState;

  beforeEach(() => {
    const board = emptyBoard();
    placeKings(board, { row: 7, col: 4 }, { row: 0, col: 4 });
    // White pawn on row 3, col 4; Black pawn just double-pushed to row 3, col 3.
    setPieceAt(board, { row: 3, col: 4 }, makePiece(PieceType.Pawn, Color.White));
    setPieceAt(board, { row: 3, col: 3 }, makePiece(PieceType.Pawn, Color.Black));

    state = baseState({
      board,
      currentTurn: Color.White,
      enPassantTarget: { row: 2, col: 3 },
    });
  });

  it('detects en passant move to the left', () => {
    const epMoves = getEnPassantMoves(state, { row: 3, col: 4 });
    expect(epMoves.length).toBeGreaterThanOrEqual(1);
    const ep = epMoves.find((m: Move) => m.to.row === 2 && m.to.col === 3);
    expect(ep).toBeDefined();
    expect(ep?.isEnPassant).toBe(true);
  });

  it('applies en passant left: white pawn captures and black pawn is removed', () => {
    const epMoves = getEnPassantMoves(state, { row: 3, col: 4 });
    const ep = epMoves.find((m: Move) => m.to.row === 2 && m.to.col === 3);
    if (ep === undefined) throw new Error('Expected en passant move not found');

    const newState = applyMove(state, ep);

    expect(getPieceAt(newState.board, { row: 2, col: 3 })?.color).toBe(Color.White);
    expect(getPieceAt(newState.board, { row: 3, col: 4 })).toBeNull();
    expect(getPieceAt(newState.board, { row: 3, col: 3 })).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// En Passant – Black captures White pawn to the right (col+1 from Black's perspective)
// ---------------------------------------------------------------------------
describe('En Passant – Black captures right', () => {
  let state: GameState;

  beforeEach(() => {
    // Black pawn on row 4, col 3 (rank 4).
    // White pawn just double-pushed from row 6 to row 4, col 4 → enPassantTarget = { row: 5, col: 4 }.
    const board = emptyBoard();
    placeKings(board, { row: 7, col: 4 }, { row: 0, col: 4 });
    setPieceAt(board, { row: 4, col: 3 }, makePiece(PieceType.Pawn, Color.Black));
    setPieceAt(board, { row: 4, col: 4 }, makePiece(PieceType.Pawn, Color.White));

    state = baseState({
      board,
      currentTurn: Color.Black,
      enPassantTarget: { row: 5, col: 4 },
    });
  });

  it('detects en passant move for black pawn to the right', () => {
    const epMoves = getEnPassantMoves(state, { row: 4, col: 3 });
    expect(epMoves.length).toBeGreaterThanOrEqual(1);
    const ep = epMoves.find((m: Move) => m.to.row === 5 && m.to.col === 4);
    expect(ep).toBeDefined();
    expect(ep?.isEnPassant).toBe(true);
  });

  it('applies en passant: black pawn moves and white pawn is removed', () => {
    const epMoves = getEnPassantMoves(state, { row: 4, col: 3 });
    const ep = epMoves.find((m: Move) => m.to.row === 5 && m.to.col === 4);
    if (ep === undefined) throw new Error('Expected en passant move not found');

    const newState = applyMove(state, ep);

    expect(getPieceAt(newState.board, { row: 5, col: 4 })?.color).toBe(Color.Black);
    expect(getPieceAt(newState.board, { row: 4, col: 3 })).toBeNull();
    expect(getPieceAt(newState.board, { row: 4, col: 4 })).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// En Passant – Black captures White pawn to the left (col-1 from Black's perspective)
// ---------------------------------------------------------------------------
describe('En Passant – Black captures left', () => {
  let state: GameState;

  beforeEach(() => {
    // Black pawn on row 4, col 5; White pawn just double-pushed to row 4, col 4.
    const board = emptyBoard();
    placeKings(board, { row: 7, col: 4 }, { row: 0, col: 4 });
    setPieceAt(board, { row: 4, col: 5 }, makePiece(PieceType.Pawn, Color.Black));
    setPieceAt(board, { row: 4, col: 4 }, makePiece(PieceType.Pawn, Color.White));

    state = baseState({
      board,
      currentTurn: Color.Black,
      enPassantTarget: { row: 5, col: 4 },
    });
  });

  it('detects en passant move for black pawn to the left', () => {
    const epMoves = getEnPassantMoves(state, { row: 4, col: 5 });
    expect(epMoves.length).toBeGreaterThanOrEqual(1);
    const ep = epMoves.find((m: Move) => m.to.row === 5 && m.to.col === 4);
    expect(ep).toBeDefined();
    expect(ep?.isEnPassant).toBe(true);
  });

  it('applies en passant left: black pawn captures and white pawn is removed', () => {
    const epMoves = getEnPassantMoves(state, { row: 4, col: 5 });
    const ep = epMoves.find((m: Move) => m.to.row === 5 && m.to.col === 4);
    if (ep === undefined) throw new Error('Expected en passant move not found');

    const newState = applyMove(state, ep);

    expect(getPieceAt(newState.board, { row: 5, col: 4 })?.color).toBe(Color.Black);
    expect(getPieceAt(newState.board, { row: 4, col: 5 })).toBeNull();
    expect(getPieceAt(newState.board, { row: 4, col: 4 })).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// En Passant is only available immediately after the double pawn push
// ---------------------------------------------------------------------------
describe('En Passant – only available immediately after double push', () => {
  it('en passant target is cleared after the next move', () => {
    // Build a state where en passant is available but then white makes a different move.
    const board = emptyBoard();
    placeKings(board, { row: 7, col: 0 }, { row: 0, col: 0 });
    // White pawn on row 3, col 4; Black pawn just double-pushed to row 3, col 5.
    setPieceAt(board, { row: 3, col: 4 }, makePiece(PieceType.Pawn, Color.White));
    setPieceAt(board, { row: 3, col: 5 }, makePiece(PieceType.Pawn, Color.Black));
    // Add a second white pawn to make an unrelated move.
    setPieceAt(board, { row: 6, col: 1 }, makePiece(PieceType.Pawn, Color.White));

    const state = baseState({
      board,
      currentTurn: Color.White,
      enPassantTarget: { row: 2, col: 5 },
    });

    // White makes an unrelated pawn push instead of en passant.
    const unrelatedMove: Move = {
      from: { row: 6, col: 1 },
      to: { row: 5, col: 1 },
      piece: makePiece(PieceType.Pawn, Color.White),
    };

    const afterUnrelated = applyMove(state, unrelatedMove);

    // Now it's Black's turn; en passant target should be cleared.
    expect(afterUnrelated.enPassantTarget).toBeNull();
  });

  it('en passant target is set after a double pawn push and cleared the move after', () => {
    // Start from initial state and simulate double push of white pawn then verify ep target.
    const initState = createInitialGameState();

    // White double pushes e-pawn: row 6 col 4 → row 4 col 4.
    const doublePush: Move = {
      from: { row: 6, col: 4 },
      to: { row: 4, col: 4 },
      piece: makePiece(PieceType.Pawn, Color.White),
    };

    const afterDoublePush = applyMove(initState, doublePush);
    // En passant target should be row 5, col 4.
    expect(afterDoublePush.enPassantTarget).not.toBeNull();
    expect(afterDoublePush.enPassantTarget?.row).toBe(5);
    expect(afterDoublePush.enPassantTarget?.col).toBe(4);

    // Black makes an unrelated move (d-pawn single push).
    const blackMove: Move = {
      from: { row: 1, col: 3 },
      to: { row: 2, col: 3 },
      piece: makePiece(PieceType.Pawn, Color.Black),
    };

    const afterBlackMove = applyMove(afterDoublePush, blackMove);
    // En passant target must be cleared after Black's move.
    expect(afterBlackMove.enPassantTarget).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// isPawnPromotion helper
// ---------------------------------------------------------------------------
describe('isPawnPromotion', () => {
  it('returns true when white pawn reaches row 0', () => {
    const whitePawn = makePiece(PieceType.Pawn, Color.White);
    expect(isPawnPromotion(whitePawn, 0)).toBe(true);
  });

  it('returns false when white pawn is not at row 0', () => {
    const whitePawn = makePiece(PieceType.Pawn, Color.White);
    expect(isPawnPromotion(whitePawn, 1)).toBe(false);
    expect(isPawnPromotion(whitePawn, 6)).toBe(false);
  });

  it('returns true when black pawn reaches row 7', () => {
    const blackPawn = makePiece(PieceType.Pawn, Color.Black);
    expect(isPawnPromotion(blackPawn, 7)).toBe(true);
  });

  it('returns false when black pawn is not at row 7', () => {
    const blackPawn = makePiece(PieceType.Pawn, Color.Black);
    expect(isPawnPromotion(blackPawn, 6)).toBe(false);
    expect(isPawnPromotion(blackPawn, 0)).toBe(false);
  });

  it('returns false for non-pawn pieces even at promotion rows', () => {
    expect(isPawnPromotion(makePiece(PieceType.Queen, Color.White), 0)).toBe(false);
    expect(isPawnPromotion(makePiece(PieceType.Rook, Color.Black), 7)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Pawn Promotion – White pawn auto-promotes to Queen
// ---------------------------------------------------------------------------
describe('Pawn Promotion – White promotes to Queen', () => {
  it('white pawn is replaced by queen when reaching row 0 via straight move', () => {
    const board = emptyBoard();
    placeKings(board, { row: 7, col: 4 }, { row: 0, col: 7 });
    // White pawn one step from promotion.
    setPieceAt(board, { row: 1, col: 2 }, makePiece(PieceType.Pawn, Color.White));

    const state = baseState({
      board,
      currentTurn: Color.White,
    });

    const promotionMove: Move = {
      from: { row: 1, col: 2 },
      to: { row: 0, col: 2 },
      piece: makePiece(PieceType.Pawn, Color.White),
      isPromotion: true,
      promotionPiece: PieceType.Queen,
    };

    const newState = applyMove(state, promotionMove);
    const promotedPiece = getPieceAt(newState.board, { row: 0, col: 2 });

    expect(promotedPiece).not.toBeNull();
    expect(promotedPiece?.type).toBe(PieceType.Queen);
    expect(promotedPiece?.color).toBe(Color.White);
    expect(getPieceAt(newState.board, { row: 1, col: 2 })).toBeNull();
  });

  it('white pawn is replaced by queen when capturing diagonally to row 0', () => {
    const board = emptyBoard();
    placeKings(board, { row: 7, col: 4 }, { row: 0, col: 7 });
    setPieceAt(board, { row: 1, col: 2 }, makePiece(PieceType.Pawn, Color.White));
    // Black piece to capture diagonally
    setPieceAt(board, { row: 0, col: 3 }, makePiece(PieceType.Rook, Color.Black));

    const state = baseState({
      board,
      currentTurn: Color.White,
    });

    const promotionCapture: Move = {
      from: { row: 1, col: 2 },
      to: { row: 0, col: 3 },
      piece: makePiece(PieceType.Pawn, Color.White),
      capturedPiece: makePiece(PieceType.Rook, Color.Black),
      isPromotion: true,
      promotionPiece: PieceType.Queen,
    };

    const newState = applyMove(state, promotionCapture);
    const promotedPiece = getPieceAt(newState.board, { row: 0, col: 3 });

    expect(promotedPiece?.type).toBe(PieceType.Queen);
    expect(promotedPiece?.color).toBe(Color.White);
  });
});

// ---------------------------------------------------------------------------
// Pawn Promotion – Black pawn auto-promotes to Queen
// ---------------------------------------------------------------------------
describe('Pawn Promotion – Black promotes to Queen', () => {
  it('black pawn is replaced by queen when reaching row 7 via straight move', () => {
    const board = emptyBoard();
    placeKings(board, { row: 7, col: 0 }, { row: 0, col: 4 });
    // Black pawn one step from promotion.
    setPieceAt(board, { row: 6, col: 5 }, makePiece(PieceType.Pawn, Color.Black));

    const state = baseState({
      board,
      currentTurn: Color.Black,
    });

    const promotionMove: Move = {
      from: { row: 6, col: 5 },
      to: { row: 7, col: 5 },
      piece: makePiece(PieceType.Pawn, Color.Black),
      isPromotion: true,
      promotionPiece: PieceType.Queen,
    };

    const newState = applyMove(state, promotionMove);
    const promotedPiece = getPieceAt(newState.board, { row: 7, col: 5 });

    expect(promotedPiece).not.toBeNull();
    expect(promotedPiece?.type).toBe(PieceType.Queen);
    expect(promotedPiece?.color).toBe(Color.Black);
    expect(getPieceAt(newState.board, { row: 6, col: 5 })).toBeNull();
  });

  it('black pawn is replaced by queen when capturing diagonally to row 7', () => {
    const board = emptyBoard();
    placeKings(board, { row: 7, col: 0 }, { row: 0, col: 4 });
    setPieceAt(board, { row: 6, col: 5 }, makePiece(PieceType.Pawn, Color.Black));
    // White piece to capture diagonally
    setPieceAt(board, { row: 7, col: 4 }, makePiece(PieceType.Rook, Color.White));

    const state = baseState({
      board,
      currentTurn: Color.Black,
    });

    const promotionCapture: Move = {
      from: { row: 6, col: 5 },
      to: { row: 7, col: 4 },
      piece: makePiece(PieceType.Pawn, Color.Black),
      capturedPiece: makePiece(PieceType.Rook, Color.White),
      isPromotion: true,
      promotionPiece: PieceType.Queen,
    };

    const newState = applyMove(state, promotionCapture);
    const promotedPiece = getPieceAt(newState.board, { row: 7, col: 4 });

    expect(promotedPiece?.type).toBe(PieceType.Queen);
    expect(promotedPiece?.color).toBe(Color.Black);
  });
});

// ---------------------------------------------------------------------------
// Promotion move appears in getAllLegalMoves
// ---------------------------------------------------------------------------
describe('Pawn Promotion – appears in legal moves', () => {
  it('getAllLegalMoves includes a promotion move for white pawn at row 1', () => {
    const board = emptyBoard();
    placeKings(board, { row: 7, col: 4 }, { row: 0, col: 7 });
    setPieceAt(board, { row: 1, col: 2 }, makePiece(PieceType.Pawn, Color.White));

    const state = baseState({
      board,
      currentTurn: Color.White,
    });

    const legalMoves = getAllLegalMoves(state, Color.White);
    const promotionMoves = legalMoves.filter((m: Move) => m.isPromotion === true);
    expect(promotionMoves.length).toBeGreaterThanOrEqual(1);

    const queenPromo = promotionMoves.find(
      (m: Move) => m.promotionPiece === PieceType.Queen
    );
    expect(queenPromo).toBeDefined();
  });

  it('getAllLegalMoves includes a promotion move for black pawn at row 6', () => {
    const board = emptyBoard();
    placeKings(board, { row: 7, col: 0 }, { row: 0, col: 4 });
    setPieceAt(board, { row: 6, col: 5 }, makePiece(PieceType.Pawn, Color.Black));

    const state = baseState({
      board,
      currentTurn: Color.Black,
    });

    const legalMoves = getAllLegalMoves(state, Color.Black);
    const promotionMoves = legalMoves.filter((m: Move) => m.isPromotion === true);
    expect(promotionMoves.length).toBeGreaterThanOrEqual(1);

    const queenPromo = promotionMoves.find(
      (m: Move) => m.promotionPiece === PieceType.Queen
    );
    expect(queenPromo).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// En Passant – not available when enPassantTarget is null
// ---------------------------------------------------------------------------
describe('En Passant – not available when no target set', () => {
  it('returns no en passant moves when enPassantTarget is null', () => {
    const board = emptyBoard();
    placeKings(board, { row: 7, col: 4 }, { row: 0, col: 4 });
    setPieceAt(board, { row: 3, col: 4 }, makePiece(PieceType.Pawn, Color.White));
    setPieceAt(board, { row: 3, col: 5 }, makePiece(PieceType.Pawn, Color.Black));

    const state = baseState({
      board,
      currentTurn: Color.White,
      enPassantTarget: null,
    });

    const epMoves = getEnPassantMoves(state, { row: 3, col: 4 });
    expect(epMoves.length).toBe(0);
  });

  it('returns no en passant moves for black when enPassantTarget is null', () => {
    const board = emptyBoard();
    placeKings(board, { row: 7, col: 4 }, { row: 0, col: 4 });
    setPieceAt(board, { row: 4, col: 3 }, makePiece(PieceType.Pawn, Color.Black));
    setPieceAt(board, { row: 4, col: 4 }, makePiece(PieceType.Pawn, Color.White));

    const state = baseState({
      board,
      currentTurn: Color.Black,
      enPassantTarget: null,
    });

    const epMoves = getEnPassantMoves(state, { row: 4, col: 3 });
    expect(epMoves.length).toBe(0);
  });
});