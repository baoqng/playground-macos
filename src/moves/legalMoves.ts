// bloom-deps:
import { Board, Position, Move, Color } from '../types';
import { getPseudoLegalMoves } from './pseudoLegalMoves';
import { applyMove } from './applyMove';
import { isInCheck } from '../detection/isInCheck';

export function getLegalMoves(board: Board, pos: Position, activeColor: Color): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];

  if (piece === null) {
    return [];
  }

  if (piece.color !== activeColor) {
    return [];
  }

  const pseudoMoves = getPseudoLegalMoves(board, pos);

  const legalMoves = pseudoMoves.filter((move: Move) => {
    const newBoard = applyMove(board, move);
    return !isInCheck(newBoard, activeColor);
  });

  return legalMoves;
}