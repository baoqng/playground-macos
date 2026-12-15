// bloom-deps:
import { Board, Position, Color, Move } from './types';
import { getPseudoLegalMoves } from './moves/getPseudoLegalMoves';
import { applyMove } from './applyMove';
import { isInCheck } from './isInCheck';
import { areGeneralsFacing } from './areGeneralsFacing';

export function getLegalMoves(board: Board, pos: Position, color: Color): Move[] {
  const pseudoMoves = getPseudoLegalMoves(board, pos, color);

  return pseudoMoves.filter((move: Move) => {
    const newBoard = applyMove(board, move);

    if (isInCheck(newBoard, color)) {
      return false;
    }

    if (areGeneralsFacing(newBoard)) {
      return false;
    }

    return true;
  });
}