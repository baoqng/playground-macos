// bloom-deps:
import { Board, Position, Move } from '../types';
import { getPseudoLegalMoves } from './pseudoLegalMoves';
import { applyMove } from './applyMove';
import { isInCheck } from '../detection/isInCheck';
import { isGeneralsFacing } from '../detection/isGeneralsFacing';

export function getLegalMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  const color = piece.color;
  const pseudoMoves = getPseudoLegalMoves(board, pos);

  return pseudoMoves.filter((move) => {
    const newBoard = applyMove(board, move);
    return !isInCheck(newBoard, color) && !isGeneralsFacing(newBoard);
  });
}