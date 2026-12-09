// bloom-deps:
import { BoardState, Piece, Square, Move, CastlingRights } from '../types';

function clonePiece(piece: Piece | null): Piece | null {
  if (piece === null) return null;
  if (typeof piece !== 'object') {
    throw new Error(`Board cell contains invalid element: expected Piece object or null, got ${typeof piece}`);
  }
  return { type: piece.type, color: piece.color };
}

function cloneSquare(square: Square | null): Square | null {
  if (square === null) return null;
  return { row: square.row, col: square.col };
}

function cloneMove(move: Move): Move {
  const cloned: Move = {
    from: { row: move.from.row, col: move.from.col },
    to: { row: move.to.row, col: move.to.col },
  };
  if (move.isEnPassant !== undefined) cloned.isEnPassant = move.isEnPassant;
  if (move.isCastling !== undefined) cloned.isCastling = move.isCastling;
  if (move.isPromotion !== undefined) cloned.isPromotion = move.isPromotion;
  return cloned;
}

function cloneCastlingRights(castlingRights: CastlingRights): CastlingRights {
  if (
    castlingRights === null ||
    castlingRights === undefined ||
    typeof castlingRights !== 'object' ||
    typeof castlingRights.whiteKingside !== 'boolean' ||
    typeof castlingRights.whiteQueenside !== 'boolean' ||
    typeof castlingRights.blackKingside !== 'boolean' ||
    typeof castlingRights.blackQueenside !== 'boolean'
  ) {
    throw new Error('state.castlingRights is missing or is not an object with boolean fields');
  }
  return {
    whiteKingside: castlingRights.whiteKingside,
    whiteQueenside: castlingRights.whiteQueenside,
    blackKingside: castlingRights.blackKingside,
    blackQueenside: castlingRights.blackQueenside,
  };
}

export function cloneBoardState(state: BoardState): BoardState {
  if (state === null || state === undefined) {
    throw new Error('state is null or undefined');
  }

  if (!Array.isArray(state.board)) {
    throw new Error('state.board is not a 2D array');
  }

  for (let r = 0; r < state.board.length; r++) {
    if (!Array.isArray(state.board[r])) {
      throw new Error(`state.board is not a 2D array: row ${r} is not an array`);
    }
    for (let c = 0; c < state.board[r].length; c++) {
      const cell = state.board[r][c];
      if (cell !== null && (typeof cell !== 'object' || Array.isArray(cell))) {
        throw new Error(`state.board contains invalid element at [${r}][${c}]: expected Piece object or null`);
      }
    }
  }

  if (
    state.castlingRights === null ||
    state.castlingRights === undefined ||
    typeof state.castlingRights !== 'object' ||
    typeof state.castlingRights.whiteKingside !== 'boolean' ||
    typeof state.castlingRights.whiteQueenside !== 'boolean' ||
    typeof state.castlingRights.blackKingside !== 'boolean' ||
    typeof state.castlingRights.blackQueenside !== 'boolean'
  ) {
    throw new Error('state.castlingRights is missing or is not an object with boolean fields');
  }

  if (!Array.isArray(state.moveHistory)) {
    throw new Error('state.moveHistory is not an array');
  }

  const clonedBoard: (Piece | null)[][] = state.board.map((row) =>
    row.map((cell) => clonePiece(cell))
  );

  const clonedCastlingRights: CastlingRights = cloneCastlingRights(state.castlingRights);

  const clonedEnPassantTarget: Square | null = cloneSquare(state.enPassantTarget);

  const clonedMoveHistory: Move[] = state.moveHistory.map((move) => cloneMove(move));

  return {
    board: clonedBoard,
    activeColor: state.activeColor,
    castlingRights: clonedCastlingRights,
    enPassantTarget: clonedEnPassantTarget,
    halfMoveClock: state.halfMoveClock,
    fullMoveNumber: state.fullMoveNumber,
    moveHistory: clonedMoveHistory,
  };
}