// bloom-deps:
import { Piece, Position, Move } from '../types';
import { getPseudoLegalMoves } from './pseudoLegalMoves';
import { applyMove } from './applyMove';
import { isInCheck } from '../detection/isInCheck';
import { isFlyingGeneralViolation } from '../detection/flyingGeneral';

export function getLegalMoves(board: (Piece | null)[][], pos: Position): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  const color = piece.color;
  const pseudoLegal = getPseudoLegalMoves(board, pos);
  const legal: Move[] = [];

  for (const move of pseudoLegal) {
    const newBoard = applyMove(board, move);
    if (isInCheck(newBoard, color)) {
      continue;
    }
    if (isFlyingGeneralViolation(newBoard)) {
      continue;
    }
    legal.push(move);
  }

  return legal;
}