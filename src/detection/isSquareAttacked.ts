// bloom-deps:
import { Board, Position, Color } from '../types';
import { getPseudoLegalMoves } from '../moves/pseudoLegalMoves';

export function isSquareAttacked(board: Board, pos: Position, byColor: Color): boolean {
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.color === byColor) {
        const moves = getPseudoLegalMoves(board, { row: r, col: c });
        for (const move of moves) {
          if (move.to.row === pos.row && move.to.col === pos.col) {
            return true;
          }
        }
      }
    }
  }
  return false;
}