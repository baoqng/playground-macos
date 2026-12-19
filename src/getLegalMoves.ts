// bloom-deps:
import { Board, Position, Move } from './types';
import { getPseudoLegalMoves } from './moves/getPseudoLegalMoves';
import { applyMove } from './applyMove';
import { isFlyingGeneralViolation } from './isFlyingGeneralViolation';
import { isInCheck } from './isInCheck';

export function getLegalMoves(board: Board, pos: Position): Move[] {
  if (
    pos.row < 0 ||
    pos.row > 9 ||
    pos.col < 0 ||
    pos.col > 8
  ) {
    return [];
  }

  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  const candidates = getPseudoLegalMoves(board, pos);
  const legal: Move[] = [];

  for (const move of candidates) {
    const newBoard = applyMove(board, move);
    if (isFlyingGeneralViolation(newBoard)) {
      continue;
    }
    if (isInCheck(newBoard, piece.color)) {
      continue;
    }
    legal.push(move);
  }

  return legal;
}