// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { getPseudoLegalMoves } from './pseudoLegalMoves';
import { isMoveLegal } from './isMoveLegal';

export function getLegalMovesForPiece(board: Board, pos: Position, color: Color): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null) {
    return [];
  }

  if (piece.color !== color) {
    return [];
  }

  const pseudoLegalMoves = getPseudoLegalMoves(board, pos);

  const legalMoves = pseudoLegalMoves.filter((move) => isMoveLegal(board, move, color));

  return legalMoves;
}