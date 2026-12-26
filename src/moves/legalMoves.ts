// bloom-deps:
import { Board, Position, Move } from '../types';
import { getPseudoLegalMoves } from './pseudoLegalMoves';
import { applyMove } from '../board/applyMove';
import { isInCheck } from '../board/isInCheck';

export function getLegalMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  const pseudoLegalMoves = getPseudoLegalMoves(board, pos);

  const legalMoves: Move[] = [];
  for (const move of pseudoLegalMoves) {
    const newBoard = applyMove(board, move);
    const inCheck = isInCheck(newBoard, piece.color);
    if (!inCheck) {
      legalMoves.push(move);
    }
  }

  return legalMoves;
}