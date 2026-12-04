// bloom-deps:
import {
  Board,
  CastlingRights,
  GameState,
  GameStatus,
  Move,
  Piece,
  PieceColor,
  PieceType,
  Position,
  BOARD_SIZE,
  BLACK_BACK_RANK,
  BLACK_PAWN_START_ROW,
  BLACK_PROMOTION_ROW,
  WHITE_BACK_RANK,
  WHITE_PAWN_START_ROW,
  WHITE_PROMOTION_ROW,
  WHITE_PAWN_DIRECTION,
  BLACK_PAWN_DIRECTION,
  COL_A,
  COL_E,
  COL_G,
  COL_C,
  COL_F,
  COL_D,
  COL_H,
  KINGSIDE_ROOK_COL,
  QUEENSIDE_ROOK_COL,
  KING_START_COL,
  KINGSIDE_KING_DEST_COL,
  QUEENSIDE_KING_DEST_COL,
  KINGSIDE_ROOK_DEST_COL,
  QUEENSIDE_ROOK_DEST_COL,
  isInBounds,
} from './types';

import { createInitialBoard, createInitialGameState } from './boardSetup';
import { findKingPosition, isSquareAttacked, isKingInCheck } from './checkDetection';
import { getLegalMoves, getAllLegalMoves } from './legalMoves';

export {
  createInitialBoard,
  createInitialGameState,
  findKingPosition,
  isSquareAttacked,
  isKingInCheck,
  getLegalMoves,
  getAllLegalMoves,
};

export type {
  PieceType,
  PieceColor,
  Piece,
  Position,
  Board,
  Move,
  GameStatus,
  CastlingRights,
  GameState,
};

function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function cloneCastlingRights(rights: CastlingRights): CastlingRights {
  return { ...rights };
}

function updateCastlingRights(
  rights: CastlingRights,
  piece: Piece,
  from: Position
): CastlingRights {
  const updated = cloneCastlingRights(rights);

  if (piece.type === 'king') {
    if (piece.color === 'white') {
      updated.whiteKingside = false;
      updated.whiteQueenside = false;
    } else {
      updated.blackKingside = false;
      updated.blackQueenside = false;
    }
  }

  if (piece.type === 'rook') {
    if (piece.color === 'white' && from.row === WHITE_BACK_RANK) {
      if (from.col === KINGSIDE_ROOK_COL) {
        updated.whiteKingside = false;
      } else if (from.col === QUEENSIDE_ROOK_COL) {
        updated.whiteQueenside = false;
      }
    } else if (piece.color === 'black' && from.row === BLACK_BACK_RANK) {
      if (from.col === KINGSIDE_ROOK_COL) {
        updated.blackKingside = false;
      } else if (from.col === QUEENSIDE_ROOK_COL) {
        updated.blackQueenside = false;
      }
    }
  }

  return updated;
}

function updateCastlingRightsForCapture(
  rights: CastlingRights,
  to: Position
): CastlingRights {
  const updated = cloneCastlingRights(rights);

  if (to.row === WHITE_BACK_RANK) {
    if (to.col === KINGSIDE_ROOK_COL) {
      updated.whiteKingside = false;
    } else if (to.col === QUEENSIDE_ROOK_COL) {
      updated.whiteQueenside = false;
    }
  } else if (to.row === BLACK_BACK_RANK) {
    if (to.col === KINGSIDE_ROOK_COL) {
      updated.blackKingside = false;
    } else if (to.col === QUEENSIDE_ROOK_COL) {
      updated.blackQueenside = false;
    }
  }

  return updated;
}

function detectEnPassantTarget(
  piece: Piece,
  from: Position,
  to: Position
): Position | null {
  if (piece.type !== 'pawn') {
    return null;
  }

  const rowDiff = Math.abs(to.row - from.row);
  if (rowDiff !== 2) {
    return null;
  }

  const epRow = piece.color === 'white'
    ? from.row + WHITE_PAWN_DIRECTION
    : from.row + BLACK_PAWN_DIRECTION;

  return { row: epRow, col: from.col };
}

function isKingsideCastle(piece: Piece, from: Position, to: Position): boolean {
  return (
    piece.type === 'king' &&
    from.col === KING_START_COL &&
    to.col === KINGSIDE_KING_DEST_COL
  );
}

function isQueensideCastle(piece: Piece, from: Position, to: Position): boolean {
  return (
    piece.type === 'king' &&
    from.col === KING_START_COL &&
    to.col === QUEENSIDE_KING_DEST_COL
  );
}

function isPawnPromotion(piece: Piece, to: Position): boolean {
  if (piece.type !== 'pawn') return false;
  if (piece.color === 'white' && to.row === WHITE_PROMOTION_ROW) return true;
  if (piece.color === 'black' && to.row === BLACK_PROMOTION_ROW) return true;
  return false;
}

function isEnPassantCapture(
  piece: Piece,
  from: Position,
  to: Position,
  enPassantTarget: Position | null
): boolean {
  if (piece.type !== 'pawn') return false;
  if (!enPassantTarget) return false;
  return (
    to.row === enPassantTarget.row &&
    to.col === enPassantTarget.col &&
    Math.abs(to.col - from.col) === 1
  );
}

export function makeMove(gameState: GameState, from: Position, to: Position): GameState {
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be a non-null object');
  }
  if (typeof from !== 'object' || from === null) {
    throw new TypeError('from must be a non-null object');
  }
  if (typeof to !== 'object' || to === null) {
    throw new TypeError('to must be a non-null object');
  }

  const { board, currentTurn, castlingRights, enPassantTarget, status, moveHistory } = gameState;

  if (status === 'checkmate' || status === 'stalemate') {
    throw new Error('Game is already over; no further moves are accepted');
  }

  if (!isInBounds(from.row, from.col)) {
    throw new Error(`Invalid from position: (${from.row}, ${from.col})`);
  }
  if (!isInBounds(to.row, to.col)) {
    throw new Error(`Invalid to position: (${to.row}, ${to.col})`);
  }

  const piece = board[from.row][from.col];
  if (!piece) {
    throw new Error(`No piece at position (${from.row}, ${from.col})`);
  }

  if (piece.color !== currentTurn) {
    throw new Error(`It is ${currentTurn}'s turn, not ${piece.color}'s`);
  }

  const legalMoves = getLegalMoves(gameState, from);
  const matchingMove = legalMoves.find(
    (m) => m.to.row === to.row && m.to.col === to.col
  );

  if (!matchingMove) {
    throw new Error(
      `Move from (${from.row},${from.col}) to (${to.row},${to.col}) is not legal`
    );
  }

  const newBoard = cloneBoard(board);

  const capturedPiece = newBoard[to.row][to.col];

  const enPassant = isEnPassantCapture(piece, from, to, enPassantTarget);
  const kingsideCastle = isKingsideCastle(piece, from, to);
  const queensideCastle = isQueensideCastle(piece, from, to);
  const promotion = isPawnPromotion(piece, to);

  newBoard[from.row][from.col] = null;

  let pieceToPlace: Piece = { ...piece };
  if (promotion) {
    pieceToPlace = { type: 'queen', color: piece.color };
  }
  newBoard[to.row][to.col] = pieceToPlace;

  if (enPassant) {
    const capturedPawnRow = piece.color === 'white' ? to.row + 1 : to.row - 1;
    newBoard[capturedPawnRow][to.col] = null;
  }

  if (kingsideCastle) {
    const rookRow = from.row;
    const rookPiece = newBoard[rookRow][KINGSIDE_ROOK_COL];
    newBoard[rookRow][KINGSIDE_ROOK_COL] = null;
    newBoard[rookRow][KINGSIDE_ROOK_DEST_COL] = rookPiece;
  } else if (queensideCastle) {
    const rookRow = from.row;
    const rookPiece = newBoard[rookRow][QUEENSIDE_ROOK_COL];
    newBoard[rookRow][QUEENSIDE_ROOK_COL] = null;
    newBoard[rookRow][QUEENSIDE_ROOK_DEST_COL] = rookPiece;
  }

  let newCastlingRights = updateCastlingRights(castlingRights, piece, from);
  if (capturedPiece) {
    newCastlingRights = updateCastlingRightsForCapture(newCastlingRights, to);
  }

  const newEnPassantTarget = detectEnPassantTarget(piece, from, to);

  const nextTurn: PieceColor = currentTurn === 'white' ? 'black' : 'white';

  const moveRecord: Move = {
    from: { ...from },
    to: { ...to },
    capturedPiece: enPassant
      ? { type: 'pawn', color: nextTurn }
      : (capturedPiece ?? null),
    isEnPassant: enPassant || undefined,
    isCastling: (kingsideCastle || queensideCastle) || undefined,
    isPromotion: promotion || undefined,
    promotionPiece: promotion ? 'queen' : undefined,
  };

  const newMoveHistory = [...moveHistory, moveRecord];

  const intermediateState: GameState = {
    board: newBoard,
    currentTurn: nextTurn,
    castlingRights: newCastlingRights,
    enPassantTarget: newEnPassantTarget,
    status: 'active',
    moveHistory: newMoveHistory,
  };

  const opponentInCheck = isKingInCheck(newBoard, nextTurn);
  const opponentLegalMoves = getAllLegalMoves(intermediateState, nextTurn);

  const maxTotal = 1000;
  const total = opponentLegalMoves.length;
  const hasNoMoves = total <= 0;

  let newStatus: GameStatus;
  if (hasNoMoves) {
    if (opponentInCheck) {
      newStatus = 'checkmate';
    } else {
      newStatus = 'stalemate';
    }
  } else if (opponentInCheck) {
    newStatus = 'check';
  } else {
    newStatus = 'active';
  }

  const finalState: GameState = {
    ...intermediateState,
    status: newStatus,
  };

  return finalState;
}