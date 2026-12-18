// bloom-deps:
import { Board, Move, Color } from '../types';
import { applyMove } from './applyMove';
import { isInCheck } from '../detection/isInCheck';
import { isFlyingGeneral } from '../detection/isFlyingGeneral';

export function isMoveLegal(board: Board, move: Move, color: Color): boolean {
  const newBoard = applyMove(board, move);

  if (isInCheck(newBoard, color)) {
    return false;
  }

  if (isFlyingGeneral(newBoard)) {
    return false;
  }

  return true;
}