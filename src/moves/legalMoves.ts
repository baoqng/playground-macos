// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { getPseudoLegalMoves } from './pseudoLegalMoves';
import { applyMove } from '../applyMove';
import { isInCheck } from '../isInCheck';

export function getLegalMoves(board: Board, pos: Position, activeColor: Color): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];
  if (piece === null || piece.color !== activeColor) {
    return [];
  }

  const pseudoLegal = getPseudoLegalMoves(board, pos);

  const legal: Move[] = [];
  for (const move of pseudoLegal) {
    const newBoard = applyMove(board, move);
    if (!isInCheck(newBoard, activeColor)) {
      legal.push(move);
    }
  }

  return legal;
}

export { isInCheck };