// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { getPseudoLegalMoves } from './pseudoLegalMoves';
import { applyMove } from './applyMove';
import { isInCheck } from '../detection/isInCheck';

export function getLegalMoves(board: Board, pos: Position, activeColor: Color): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null) {
    return [];
  }

  if (piece.color !== activeColor) {
    return [];
  }

  const pseudoLegalMoves = getPseudoLegalMoves(board, pos);

  const legalMoves = pseudoLegalMoves.filter((move: Move) => {
    const newBoard = applyMove(board, move);
    return !isInCheck(newBoard, activeColor);
  });

  return legalMoves;
}