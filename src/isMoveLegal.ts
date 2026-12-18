// bloom-deps:
import { Board, Move, Color } from './types';
import { applyMove } from './applyMove';
import { isInCheck } from './isInCheck';
import { isFlyingGenerals } from './isFlyingGenerals';

export function isMoveLegal(board: Board, move: Move, color: Color): boolean {
  const newBoard = applyMove(board, move);

  if (isInCheck(newBoard, color)) {
    return false;
  }

  if (isFlyingGenerals(newBoard)) {
    return false;
  }

  return true;
}