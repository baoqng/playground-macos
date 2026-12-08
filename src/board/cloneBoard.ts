// bloom-deps:
import { BoardState, Piece, Position, Move, CastlingRights } from '../types';

function clonePiece(piece: Piece | null): Piece | null {
  if (piece === null) return null;
  return { type: piece.type, color: piece.color };
}

function clonePosition(pos: Position | null): Position | null {
  if (pos === null) return null;
  return { row: pos.row, col: pos.col };
}

function cloneMove(move: Move): Move {
  const cloned: Move = {
    from: { row: move.from.row, col: move.from.col },
    to: { row: move.to.row, col: move.to.col },
  };
  if (move.isEnPassant !== undefined) cloned.isEnPassant = move.isEnPassant;
  if (move.isCastling !== undefined) cloned.isCastling = move.isCastling;
  if (move.isPromotion !== undefined) cloned.isPromotion = move.isPromotion;
  if (move.promotionPiece !== undefined) cloned.promotionPiece = move.promotionPiece;
  return cloned;
}

function cloneCastlingRights(rights: CastlingRights): CastlingRights {
  return {
    whiteKingside: rights.whiteKingside,
    whiteQueenside: rights.whiteQueenside,
    blackKingside: rights.blackKingside,
    blackQueenside: rights.blackQueenside,
  };
}

export function cloneBoard(state: BoardState): BoardState {
  const newBoard: (Piece | null)[][] = [];
  for (let row = 0; row < state.board.length; row++) {
    const newRow: (Piece | null)[] = [];
    for (let col = 0; col < state.board[row].length; col++) {
      newRow.push(clonePiece(state.board[row][col]));
    }
    newBoard.push(newRow);
  }

  const newMoveHistory: Move[] = state.moveHistory.map(cloneMove);

  return {
    board: newBoard,
    activeColor: state.activeColor,
    castlingRights: cloneCastlingRights(state.castlingRights),
    enPassantTarget: clonePosition(state.enPassantTarget),
    halfMoveClock: state.halfMoveClock,
    fullMoveNumber: state.fullMoveNumber,
    moveHistory: newMoveHistory,
  };
}