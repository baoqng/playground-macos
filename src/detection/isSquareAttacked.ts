// bloom-deps:
import { Piece, Position, Color } from '../types';
import { getPseudoLegalMoves } from '../moves/pseudoLegalMoves';

export function isSquareAttackedBy(
  board: (Piece | null)[][],
  targetPos: Position,
  attackerColor: Color
): boolean {
  if (
    targetPos.row < 0 ||
    targetPos.row > 9 ||
    targetPos.col < 0 ||
    targetPos.col > 8
  ) {
    return false;
  }

  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.color === attackerColor) {
        const moves = getPseudoLegalMoves(board, { row: r, col: c });
        for (const move of moves) {
          if (move.to.row === targetPos.row && move.to.col === targetPos.col) {
            return true;
          }
        }
      }
    }
  }

  return false;
}