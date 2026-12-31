// bloom-deps:
import { Board, Position, Move } from '../types';

export function getLegalMovesForPiece(board: Board, pos: Position, allLegalMoves: Move[]): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  if (allLegalMoves.length === 0) {
    return [];
  }

  return allLegalMoves.filter(
    (move) => move.from.row === pos.row && move.from.col === pos.col
  );
}