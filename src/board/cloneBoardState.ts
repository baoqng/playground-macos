// bloom-deps:
import { BoardState, Piece, Square, Move, CastlingRights } from '../types';

export function cloneBoardState(state: BoardState): BoardState {
  if (state === null || state === undefined) {
    throw new TypeError('state must not be null or undefined');
  }

  if (!state.board || !Array.isArray(state.board)) {
    throw new TypeError('state.board must be a 2D array');
  }

  for (let row = 0; row < state.board.length; row++) {
    if (!Array.isArray(state.board[row])) {
      throw new TypeError(`state.board[${row}] must be an array`);
    }
    for (let col = 0; col < state.board[row].length; col++) {
      const cell = state.board[row][col];
      if (cell !== null) {
        if (typeof cell !== 'object') {
          throw new TypeError(`state.board[${row}][${col}] must be a Piece or null`);
        }
        if (cell.type === undefined || cell.type === null) {
          throw new TypeError(`Piece at [${row}][${col}] has invalid type property`);
        }
        if (cell.color === undefined || cell.color === null) {
          throw new TypeError(`Piece at [${row}][${col}] has invalid color property`);
        }
      }
    }
  }

  if (!state.castlingRights || typeof state.castlingRights !== 'object') {
    throw new TypeError('state.castlingRights must be a valid object with four boolean properties');
  }

  const cr = state.castlingRights;
  if (
    typeof cr.whiteKingside !== 'boolean' ||
    typeof cr.whiteQueenside !== 'boolean' ||
    typeof cr.blackKingside !== 'boolean' ||
    typeof cr.blackQueenside !== 'boolean'
  ) {
    throw new TypeError('state.castlingRights must have four boolean properties');
  }

  if (!Array.isArray(state.moveHistory)) {
    throw new TypeError('state.moveHistory must be an array');
  }

  const clonedBoard: (Piece | null)[][] = state.board.map((row) =>
    row.map((cell) => {
      if (cell === null) return null;
      return { type: cell.type, color: cell.color };
    })
  );

  const clonedCastlingRights: CastlingRights = {
    whiteKingside: cr.whiteKingside,
    whiteQueenside: cr.whiteQueenside,
    blackKingside: cr.blackKingside,
    blackQueenside: cr.blackQueenside,
  };

  let clonedEnPassantTarget: Square | null = null;
  if (state.enPassantTarget !== null && state.enPassantTarget !== undefined) {
    clonedEnPassantTarget = {
      row: state.enPassantTarget.row,
      col: state.enPassantTarget.col,
    };
  }

  const clonedMoveHistory: Move[] = state.moveHistory.map((move) => {
    const clonedMove: Move = {
      from: { row: move.from.row, col: move.from.col },
      to: { row: move.to.row, col: move.to.col },
    };
    if (move.capture !== undefined) {
      clonedMove.capture = move.capture;
    }
    if (move.enPassant !== undefined) {
      clonedMove.enPassant = move.enPassant;
    }
    if (move.castling !== undefined) {
      clonedMove.castling = move.castling;
    }
    if (move.promotion !== undefined) {
      clonedMove.promotion = move.promotion;
    }
    return clonedMove;
  });

  return {
    board: clonedBoard,
    activeColor: state.activeColor,
    castlingRights: clonedCastlingRights,
    enPassantTarget: clonedEnPassantTarget,
    moveHistory: clonedMoveHistory,
  };
}