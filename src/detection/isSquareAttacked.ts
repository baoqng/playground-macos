// bloom-deps:
import { Position, Color, Piece } from '../types';
import { getRawMoves } from '../moves/getRawMoves';

export function isSquareAttacked(
  board: (Piece | null)[][],
  targetPos: Position,
  byColor: Color
): boolean {
  if (
    targetPos.row < 0 ||
    targetPos.row > 9 ||
    targetPos.col < 0 ||
    targetPos.col > 8
  ) {
    return false;
  }

  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const piece = board[row][col];
      if (piece === null || piece.color !== byColor) {
        continue;
      }
      const moves = getRawMoves(board, { row, col });
      for (const move of moves) {
        if (move.to.row === targetPos.row && move.to.col === targetPos.col) {
          return true;
        }
      }
    }
  }

  return false;
}