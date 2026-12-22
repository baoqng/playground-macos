// bloom-deps:
import { Board, Position, Color } from '../types';
import { getPieceMoves } from '../moves/getPieceMoves';

export function isSquareAttackedBy(board: Board, targetPos: Position, attackerColor: Color): boolean {
  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.color === attackerColor) {
        const moves = getPieceMoves(board, { row: r, col: c });
        for (const move of moves) {
          if (move.row === targetPos.row && move.col === targetPos.col) {
            return true;
          }
        }
      }
    }
  }
  return false;
}