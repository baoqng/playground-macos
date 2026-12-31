// bloom-deps:
import { Board, Color, Move } from '../types';
import { getAllPseudoLegalMoves } from './allPseudoLegalMoves';
import { applyMove } from './applyMove';
import { isInCheck } from '../detection/isInCheck';
import { isFlyingGeneralViolation } from '../detection/flyingGeneral';

export function getAllLegalMoves(board: Board, color: Color): Move[] {
  const pseudoLegalMoves = getAllPseudoLegalMoves(board, color);
  return pseudoLegalMoves.filter((move) => {
    const newBoard = applyMove(board, move);
    if (isInCheck(newBoard, color)) {
      return false;
    }
    if (isFlyingGeneralViolation(newBoard)) {
      return false;
    }
    return true;
  });
}