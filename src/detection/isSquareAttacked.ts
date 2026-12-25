// bloom-deps:
import { Piece, Position, Color } from '../types';
import { getPseudoLegalMoves } from '../moves/pseudoLegalMoves';

export function isSquareAttackedBy(
  board: (Piece | null)[][],
  target: Position,
  attackerColor: Color
): boolean {
  if (
    target.row < 0 ||
    target.row > 9 ||
    target.col < 0 ||
    target.col > 8
  ) {
    return false;
  }

  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.color === attackerColor) {
        const moves = getPseudoLegalMoves(board, { row: r, col: c });
        for (const move of moves) {
          if (move.row === target.row && move.col === target.col) {
            return true;
          }
        }
      }
    }
  }

  return false;
}