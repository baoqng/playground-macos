// bloom-deps:

import {
  Board,
  CastlingRights,
  GameState,
  GameStatus,
  Move,
  MoveType,
  Piece,
  PieceColor,
  PieceType,
  Position,
  Square,
} from './types';

import {
  cloneBoard,
  getPieceAt,
  setPieceAt,
  boardToFEN,
} from './boardUtils';

function cloneCastlingRights(rights: CastlingRights): CastlingRights {
  return {
    whiteKingside: rights.whiteKingside,
    whiteQueenside: rights.whiteQueenside,
    blackKingside: rights.blackKingside,
    blackQueenside: rights.blackQueenside,
  };
}

function clonePosition(pos: Position | null): Position | null {
  if (pos === null) return null;
  return { row: pos.row, col: pos.col };
}

function updateCastlingRights(
  rights: CastlingRights,
  move: Move
): CastlingRights {
  const newRights = cloneCastlingRights(rights);

  // If king moves, lose all castling rights for that color
  if (move.piece.type === PieceType.King) {
    if (move.piece.color === PieceColor.White) {
      newRights.whiteKingside = false;
      newRights.whiteQueenside = false;
    } else {
      newRights.blackKingside = false;
      newRights.blackQueenside = false;
    }
  }

  // If rook moves from its starting square, lose that side's castling right
  if (move.piece.type === PieceType.Rook) {
    if (move.piece.color === PieceColor.White) {
      // White rooks start at row 7
      if (move.from.row === 7 && move.from.col === 7) {
        newRights.whiteKingside = false;
      }
      if (move.from.row === 7 && move.from.col === 0) {
        newRights.whiteQueenside = false;
      }
    } else {
      // Black rooks start at row 0
      if (move.from.row === 0 && move.from.col === 7) {
        newRights.blackKingside = false;
      }
      if (move.from.row === 0 && move.from.col === 0) {
        newRights.blackQueenside = false;
      }
    }
  }

  // If a rook is captured on its starting square, lose that castling right
  if (
    move.capturedPiece &&
    move.capturedPiece.type === PieceType.Rook
  ) {
    if (move.capturedPiece.color === PieceColor.White) {
      if (move.to.row === 7 && move.to.col === 7) {
        newRights.whiteKingside = false;
      }
      if (move.to.row === 7 && move.to.col === 0) {
        newRights.whiteQueenside = false;
      }
    } else {
      if (move.to.row === 0 && move.to.col === 7) {
        newRights.blackKingside = false;
      }
      if (move.to.row === 0 && move.to.col === 0) {
        newRights.blackQueenside = false;
      }
    }
  }

  return newRights;
}

function computeEnPassantTarget(move: Move): Position | null {
  // Set en passant target if pawn moves two squares
  if (move.piece.type === PieceType.Pawn) {
    const rowDiff = move.to.row - move.from.row;
    if (Math.abs(rowDiff) === 2) {
      // The en passant target is the square the pawn passed through
      const epRow = move.from.row + rowDiff / 2;
      return { row: epRow, col: move.from.col };
    }
  }
  return null;
}

function applyNormalMove(board: Board, move: Move): Board {
  let newBoard = cloneBoard(board);
  // Remove piece from source
  newBoard = setPieceAt(newBoard, move.from, null);
  // Place piece at destination
  newBoard = setPieceAt(newBoard, move.to, move.piece);
  return newBoard;
}

function applyCastlingKingside(board: Board, move: Move): Board {
  let newBoard = cloneBoard(board);
  const row = move.from.row;

  // Move king from col 4 to col 6
  newBoard = setPieceAt(newBoard, { row, col: 4 }, null);
  newBoard = setPieceAt(newBoard, { row, col: 6 }, move.piece);

  // Move rook from col 7 to col 5
  const rook: Piece = { type: PieceType.Rook, color: move.piece.color };
  newBoard = setPieceAt(newBoard, { row, col: 7 }, null);
  newBoard = setPieceAt(newBoard, { row, col: 5 }, rook);

  return newBoard;
}

function applyCastlingQueenside(board: Board, move: Move): Board {
  let newBoard = cloneBoard(board);
  const row = move.from.row;

  // Move king from col 4 to col 2
  newBoard = setPieceAt(newBoard, { row, col: 4 }, null);
  newBoard = setPieceAt(newBoard, { row, col: 2 }, move.piece);

  // Move rook from col 0 to col 3
  const rook: Piece = { type: PieceType.Rook, color: move.piece.color };
  newBoard = setPieceAt(newBoard, { row, col: 0 }, null);
  newBoard = setPieceAt(newBoard, { row, col: 3 }, rook);

  return newBoard;
}

function applyEnPassant(board: Board, move: Move): Board {
  let newBoard = cloneBoard(board);

  // Move the pawn
  newBoard = setPieceAt(newBoard, move.from, null);
  newBoard = setPieceAt(newBoard, move.to, move.piece);

  // Remove the captured pawn — it's on the same row as the moving pawn's origin,
  // but on the destination column
  const capturedPawnRow = move.from.row;
  const capturedPawnCol = move.to.col;
  newBoard = setPieceAt(newBoard, { row: capturedPawnRow, col: capturedPawnCol }, null);

  return newBoard;
}

function applyPromotion(board: Board, move: Move): Board {
  let newBoard = cloneBoard(board);

  // Remove pawn from source
  newBoard = setPieceAt(newBoard, move.from, null);

  // Place promoted piece at destination
  const promotionType = move.promotionPiece ?? PieceType.Queen;
  const promotedPiece: Piece = {
    type: promotionType,
    color: move.piece.color,
  };
  newBoard = setPieceAt(newBoard, move.to, promotedPiece);

  return newBoard;
}

function updateCapturedPieces(capturedPieces: Piece[], move: Move): Piece[] {
  const newCaptured = [...capturedPieces];

  if (move.moveType === MoveType.EnPassant) {
    // The captured piece for en passant is a pawn of the opposite color
    const capturedColor =
      move.piece.color === PieceColor.White ? PieceColor.Black : PieceColor.White;
    newCaptured.push({ type: PieceType.Pawn, color: capturedColor });
  } else if (move.capturedPiece) {
    newCaptured.push(move.capturedPiece);
  }

  return newCaptured;
}

function updateHalfMoveClock(halfMoveClock: number, move: Move): number {
  // Reset on pawn move or capture
  if (
    move.piece.type === PieceType.Pawn ||
    move.moveType === MoveType.Capture ||
    move.moveType === MoveType.EnPassant ||
    move.moveType === MoveType.PromotionCapture
  ) {
    return 0;
  }
  return halfMoveClock + 1;
}

function updateFullMoveNumber(fullMoveNumber: number, currentTurn: PieceColor): number {
  // Increment after Black's move
  if (currentTurn === PieceColor.Black) {
    return fullMoveNumber + 1;
  }
  return fullMoveNumber;
}

function serializeGameStateForHistory(board: Board, currentTurn: PieceColor, castlingRights: CastlingRights, enPassantTarget: Position | null): string {
  const fen = boardToFEN(board);
  const turn = currentTurn === PieceColor.White ? 'w' : 'b';
  const castling = [
    castlingRights.whiteKingside ? 'K' : '',
    castlingRights.whiteQueenside ? 'Q' : '',
    castlingRights.blackKingside ? 'k' : '',
    castlingRights.blackQueenside ? 'q' : '',
  ].join('') || '-';
  const ep = enPassantTarget
    ? `${String.fromCharCode(97 + enPassantTarget.col)}${8 - enPassantTarget.row}`
    : '-';
  return `${fen} ${turn} ${castling} ${ep}`;
}

export function applyMove(gameState: GameState, move: Move): GameState {
  if (gameState === null || gameState === undefined) {
    throw new TypeError('gameState must be a valid GameState object');
  }
  if (move === null || move === undefined) {
    throw new TypeError('move must be a valid Move object');
  }
  if (typeof move.moveType !== 'string') {
    throw new TypeError('move.moveType must be a string MoveType');
  }

  let newBoard: Board;

  switch (move.moveType) {
    case MoveType.Normal:
    case MoveType.Capture:
      newBoard = applyNormalMove(gameState.board, move);
      break;

    case MoveType.CastleKingside:
      newBoard = applyCastlingKingside(gameState.board, move);
      break;

    case MoveType.CastleQueenside:
      newBoard = applyCastlingQueenside(gameState.board, move);
      break;

    case MoveType.EnPassant:
      newBoard = applyEnPassant(gameState.board, move);
      break;

    case MoveType.Promotion:
    case MoveType.PromotionCapture:
      newBoard = applyPromotion(gameState.board, move);
      break;

    default:
      throw new Error(`Unknown move type: ${move.moveType}`);
  }

  const newCastlingRights = updateCastlingRights(gameState.castlingRights, move);
  const newEnPassantTarget = computeEnPassantTarget(move);
  const newHalfMoveClock = updateHalfMoveClock(gameState.halfMoveClock, move);
  const newFullMoveNumber = updateFullMoveNumber(gameState.fullMoveNumber, gameState.currentTurn);
  const nextTurn =
    gameState.currentTurn === PieceColor.White ? PieceColor.Black : PieceColor.White;
  const newCapturedPieces = updateCapturedPieces(gameState.capturedPieces, move);
  const newMoveHistory = [...gameState.moveHistory, move];

  const positionKey = serializeGameStateForHistory(
    newBoard,
    nextTurn,
    newCastlingRights,
    newEnPassantTarget
  );
  const newPositionHistory = [...gameState.positionHistory, positionKey];

  const newGameState: GameState = {
    board: newBoard,
    currentTurn: nextTurn,
    castlingRights: newCastlingRights,
    enPassantTarget: newEnPassantTarget,
    halfMoveClock: newHalfMoveClock,
    fullMoveNumber: newFullMoveNumber,
    moveHistory: newMoveHistory,
    capturedPieces: newCapturedPieces,
    status: GameStatus.Active,
    positionHistory: newPositionHistory,
  };

  return newGameState;
}