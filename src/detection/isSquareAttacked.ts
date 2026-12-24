// bloom-deps:
import { Board, Position, Color } from '../types';
import { getPseudoLegalMoves } from '../moves/pseudoLegalMoves';

export function isSquareAttacked(board: Board, target: Position, byColor: Color): boolean {
  if (target.row < 0 || target.row > 9 || target.col < 0 || target.col > 8) {
    return false;
  }

  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const piece = board[row][col];
      if (piece === null || piece.color !== byColor) {
        continue;
      }

      const moves = getPseudoLegalMoves(board, { row, col });
      for (const move of moves) {
        if (move.to.row === target.row && move.to.col === target.col) {
          return true;
        }
      }
    }
  }

  return false;
}