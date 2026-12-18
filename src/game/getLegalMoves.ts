import { Board, Position, Move } from '../types';
import { getPieceMoves } from '../moves/getPieceMoves';
import { isMoveLegal } from './isMoveLegal';

export function getLegalMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null) {
    return [];
  }

  const candidates: Position[] = getPieceMoves(board, pos);

  const legalMoves: Move[] = [];

  for (const dest of candidates) {
    const move: Move = { from: pos, to: dest };
    try {
      if (isMoveLegal(board, move, piece.color)) {
        legalMoves.push(move);
      }
    } catch {
      // Move is illegal (e.g., would remove a general from the board), skip it
    }
  }

  return legalMoves;
}