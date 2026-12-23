// bloom-deps:
import { Board, Position, Color } from '../types';
import { getRawMoves } from '../moves/getRawMoves';

export function isSquareAttacked(board: Board, target: Position, byColor: Color): boolean {
  if (
    target.row < 0 ||
    target.row >= 10 ||
    target.col < 0 ||
    target.col >= 9
  ) {
    return false;
  }

  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 9; col++) {
      const piece = board[row][col];
      if (piece === null || piece.color !== byColor) {
        continue;
      }
      const moves = getRawMoves(board, { row, col });
      for (const move of moves) {
        if (move.to.row === target.row && move.to.col === target.col) {
          return true;
        }
      }
    }
  }

  return false;
}