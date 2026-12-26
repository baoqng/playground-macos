// bloom-deps:
import { Piece, Move } from '../types';
import { applyMove } from '../moves/applyMove';
import { isInCheck } from './isInCheck';
import { isGeneralsFacing } from './isGeneralsFacing';

export function isMoveLegal(board: (Piece | null)[][], move: Move): boolean {
  const sourcePiece = board[move.from.row][move.from.col];
  if (sourcePiece === null) {
    return false;
  }

  const movingColor = sourcePiece.color;
  const newBoard = applyMove(board, move);

  if (isInCheck(newBoard, movingColor)) {
    return false;
  }

  if (isGeneralsFacing(newBoard)) {
    return false;
  }

  return true;
}