// bloom-deps:
import { Piece, Position, Color } from '../types';
import { getPseudoLegalMoves } from '../moves/pseudoLegalMoves';

export function isSquareAttacked(
  board: (Piece | null)[][],
  pos: Position,
  attackerColor: Color
): boolean {
  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.color === attackerColor) {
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