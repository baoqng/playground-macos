// bloom-deps:

import {
  PieceType,
  PieceColor,
  MoveType,
  GameStatus,
  Board,
  Move,
  GameState,
  Piece,
  Position,
  CastlingRights,
} from './types';

import {
  cloneBoard,
  getPiece,
  setPiece,
  isInBounds,
} from './board';

function cloneCastlingRights(rights: CastlingRights): CastlingRights {
  return {
    whiteKingside: rights.whiteKingside,
    whiteQueenside: rights.whiteQueenside,
    blackKingside: rights.blackKingside,
    blackQueenside: rights.blackQueenside,
  };
}

function getOpponentColor(color: PieceColor): PieceColor {
  return color === PieceColor.White ? PieceColor.Black : PieceColor.White;
}

function validateMoveInput(state: unknown, move: unknown): void {
  if (state === null || state === undefined || typeof state !== 'object') {
    throw new TypeError('state must be a non-null object');
  }

  const s = state as Record<string, unknown>;

  if (!Array.isArray(s.board)) {
    throw new TypeError('state.board must be an array');
  }

  if (typeof s.currentTurn !== 'string') {
    throw new TypeError('state.currentTurn must be a string');
  }

  if (s.castlingRights === null || typeof s.castlingRights !== 'object') {
    throw new TypeError('state.castlingRights must be an object');
  }

  if (!Array.isArray(s.moveHistory)) {
    throw new TypeError('state.moveHistory must be an array');
  }

  if (move === null || move === undefined || typeof move !== 'object') {
    throw new TypeError('move must be a non-null object');
  }

  const m = move as Record<string, unknown>;

  if (m.from === null || typeof m.from !== 'object') {
    throw new TypeError('move.from must be a non-null object');
  }

  if (m.to === null || typeof m.to !== 'object') {
    throw new TypeError('move.to must be a non-null object');
  }

  const from = m.from as Record<string, unknown>;
  const to = m.to as Record<string, unknown>;

  if (typeof from.row !== 'number' || typeof from.col !== 'number') {
    throw new TypeError('move.from must have numeric row and col');
  }

  if (typeof to.row !== 'number' || typeof to.col !== 'number') {
    throw new TypeError('move.to must have numeric row and col');
  }

  if (!Number.isInteger(from.row) || from.row < 0 || from.row > 7) {
    throw new Error(`move.from.row out of bounds: ${from.row}`);
  }

  if (!Number.isInteger(from.col) || from.col < 0 || from.col > 7) {
    throw new Error(`move.from.col out of bounds: ${from.col}`);
  }

  if (!Number.isInteger(to.row) || to.row < 0 || to.row > 7) {
    throw new Error(`move.to.row out of bounds: ${to.row}`);
  }

  if (!Number.isInteger(to.col) || to.col < 0 || to.col > 7) {
    throw new Error(`move.to.col out of bounds: ${to.col}`);
  }

  if (typeof m.type !== 'string') {
    throw new TypeError('move.type must be a string');
  }

  const validMoveTypes = Object.values(MoveType) as string[];
  if (!validMoveTypes.includes(m.type)) {
    throw new Error(`move.type is not a valid MoveType: ${m.type}`);
  }
}

function updateCastlingRights(
  rights: CastlingRights,
  board: Board,
  move: Move,
  movingPiece: Piece
): CastlingRights {
  const newRights = cloneCastlingRights(rights);

  if (movingPiece.type === PieceType.King) {
    if (movingPiece.color === PieceColor.White) {
      newRights.whiteKingside = false;
      newRights.whiteQueenside = false;
    } else {
      newRights.blackKingside = false;
      newRights.blackQueenside = false;
    }
  }

  if (movingPiece.type === PieceType.Rook) {
    if (movingPiece.color === PieceColor.White) {
      if (move.from.row === 7 && move.from.col === 0) {
        newRights.whiteQueenside = false;
      } else if (move.from.row === 7 && move.from.col === 7) {
        newRights.whiteKingside = false;
      }
    } else {
      if (move.from.row === 0 && move.from.col === 0) {
        newRights.blackQueenside = false;
      } else if (move.from.row === 0 && move.from.col === 7) {
        newRights.blackKingside = false;
      }
    }
  }

  if (move.to.row === 7 && move.to.col === 0) {
    newRights.whiteQueenside = false;
  } else if (move.to.row === 7 && move.to.col === 7) {
    newRights.whiteKingside = false;
  } else if (move.to.row === 0 && move.to.col === 0) {
    newRights.blackQueenside = false;
  } else if (move.to.row === 0 && move.to.col === 7) {
    newRights.blackKingside = false;
  }

  return newRights;
}

function computeEnPassantTarget(move: Move, movingPiece: Piece): Position | null {
  if (movingPiece.type !== PieceType.Pawn) {
    return null;
  }

  const rowDiff = move.to.row - move.from.row;
  if (Math.abs(rowDiff) !== 2) {
    return null;
  }

  const epRow = move.from.row + rowDiff / 2;
  return { row: epRow, col: move.from.col };
}

function applyKingsideCastle(newBoard: Board, color: PieceColor): void {
  const row = color === PieceColor.White ? 7 : 0;

  const rook = getPiece(newBoard, { row, col: 7 });
  if (rook !== null) {
    setPiece(newBoard, { row, col: 7 }, null);
    setPiece(newBoard, { row, col: 5 }, { ...rook, hasMoved: true });
  }
}

function applyQueensideCastle(newBoard: Board, color: PieceColor): void {
  const row = color === PieceColor.White ? 7 : 0;

  const rook = getPiece(newBoard, { row, col: 0 });
  if (rook !== null) {
    setPiece(newBoard, { row, col: 0 }, null);
    setPiece(newBoard, { row, col: 3 }, { ...rook, hasMoved: true });
  }
}

function applyEnPassantCapture(newBoard: Board, move: Move, currentTurn: PieceColor): void {
  const capturedPawnRow = currentTurn === PieceColor.White
    ? move.to.row + 1
    : move.to.row - 1;

  const capturedPawnPos: Position = { row: capturedPawnRow, col: move.to.col };

  if (isInBounds(capturedPawnPos)) {
    setPiece(newBoard, capturedPawnPos, null);
  }
}

function shouldPromote(piece: Piece, toRow: number): boolean {
  if (piece.type !== PieceType.Pawn) {
    return false;
  }
  if (piece.color === PieceColor.White && toRow === 0) {
    return true;
  }
  if (piece.color === PieceColor.Black && toRow === 7) {
    return true;
  }
  return false;
}

export function applyMove(state: GameState, move: Move): GameState {
  try {
    validateMoveInput(state, move);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new TypeError(`applyMove input validation failed: ${(error as TypeError).message}`);
    }
    throw new Error(`applyMove input validation failed: ${(error as Error).message}`);
  }

  const { from, to, type } = move;

  let movingPiece: Piece | null;
  try {
    movingPiece = getPiece(state.board, from);
  } catch (error) {
    throw new Error(`applyMove failed to get piece at from position: ${(error as Error).message}`);
  }

  if (movingPiece === null) {
    throw new Error(
      `applyMove: no piece found at from position { row: ${from.row}, col: ${from.col } }`
    );
  }

  const newBoard = cloneBoard(state.board);

  try {
    setPiece(newBoard, from, null);
  } catch (error) {
    throw new Error(`applyMove failed to clear from position: ${(error as Error).message}`);
  }

  let pieceToPlace: Piece = { ...movingPiece, hasMoved: true };

  const isPromotion =
    type === MoveType.Promotion ||
    type === MoveType.PromotionCapture ||
    shouldPromote(movingPiece, to.row);

  if (isPromotion) {
    const promotionType = move.promotionType ?? PieceType.Queen;
    pieceToPlace = {
      type: promotionType,
      color: movingPiece.color,
      hasMoved: true,
    };
  }

  try {
    setPiece(newBoard, to, pieceToPlace);
  } catch (error) {
    throw new Error(`applyMove failed to set piece at to position: ${(error as Error).message}`);
  }

  if (type === MoveType.EnPassant) {
    try {
      applyEnPassantCapture(newBoard, move, state.currentTurn);
    } catch (error) {
      throw new Error(`applyMove failed to apply en passant capture: ${(error as Error).message}`);
    }
  }

  if (type === MoveType.CastleKingside) {
    try {
      applyKingsideCastle(newBoard, state.currentTurn);
    } catch (error) {
      throw new Error(`applyMove failed to apply kingside castle: ${(error as Error).message}`);
    }
  }

  if (type === MoveType.CastleQueenside) {
    try {
      applyQueensideCastle(newBoard, state.currentTurn);
    } catch (error) {
      throw new Error(`applyMove failed to apply queenside castle: ${(error as Error).message}`);
    }
  }

  let newCastlingRights: CastlingRights;
  try {
    newCastlingRights = updateCastlingRights(
      state.castlingRights,
      newBoard,
      move,
      movingPiece
    );
  } catch (error) {
    throw new Error(`applyMove failed to update castling rights: ${(error as Error).message}`);
  }

  let newEnPassantTarget: Position | null;
  try {
    newEnPassantTarget = computeEnPassantTarget(move, movingPiece);
  } catch (error) {
    throw new Error(`applyMove failed to compute en passant target: ${(error as Error).message}`);
  }

  const isCapture =
    type === MoveType.Capture ||
    type === MoveType.EnPassant ||
    type === MoveType.PromotionCapture;

  const isPawnMove = movingPiece.type === PieceType.Pawn;

  const newHalfMoveClock =
    isCapture || isPawnMove ? 0 : state.halfMoveClock + 1;

  const newFullMoveNumber =
    state.currentTurn === PieceColor.Black
      ? state.fullMoveNumber + 1
      : state.fullMoveNumber;

  const newMoveHistory = [...state.moveHistory, move];

  const newCurrentTurn = getOpponentColor(state.currentTurn);

  const maxTotal = 1000;
  const total = newHalfMoveClock;
  const isWithinHalfMoveLimit = total <= maxTotal;

  const newState: GameState = {
    board: newBoard,
    currentTurn: newCurrentTurn,
    castlingRights: newCastlingRights,
    enPassantTarget: newEnPassantTarget,
    moveHistory: newMoveHistory,
    status: GameStatus.Playing,
    halfMoveClock: isWithinHalfMoveLimit ? newHalfMoveClock : maxTotal,
    fullMoveNumber: newFullMoveNumber,
  };

  return newState;
}