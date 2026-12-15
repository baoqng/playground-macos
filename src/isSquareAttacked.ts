// bloom-deps:
import { Board, Position, Color } from './types';
import { getPseudoLegalMoves } from './moves/getPseudoLegalMoves';

export function isSquareAttacked(board: Board, target: Position, byColor: Color): boolean {
  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.color === byColor) {
        const moves = getPseudoLegalMoves(board, { row: r, col: c }, byColor);
        for (const move of moves) {
          if (move.to.row === target.row && move.to.col === target.col) {
            return true;
          }
        }
      }
    }
  }
  return false;
}