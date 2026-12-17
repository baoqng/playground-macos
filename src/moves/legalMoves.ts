// bloom-deps:
import { BoardType, Position, Move } from '../types';
import { getPseudoLegalMoves } from './pseudoLegalMoves';
import { applyMove } from './applyMove';
import { isInCheck } from '../detection/isInCheck';

export function getLegalMoves(board: BoardType, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (piece === null || piece === undefined) {
    return [];
  }

  const color = piece.color;
  const pseudoLegalMoves = getPseudoLegalMoves(board, pos);

  const legalMoves: Move[] = [];

  for (const move of pseudoLegalMoves) {
    const newBoard = applyMove(board, move);
    if (!isInCheck(newBoard, color)) {
      legalMoves.push(move);
    }
  }

  return legalMoves;
}