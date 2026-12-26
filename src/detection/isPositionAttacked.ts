// bloom-deps:
import { Board, Position, Color } from '../types';
import { getPseudoLegalMoves } from '../moves/pseudoLegalMoves';

export function isPositionAttacked(board: Board, pos: Position, byColor: Color): boolean {
  try {
    if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
      return false;
    }

    for (let r = 0; r <= 9; r++) {
      for (let c = 0; c <= 8; c++) {
        const piece = board[r][c];
        if (piece !== null && piece.color === byColor) {
          try {
            const moves = getPseudoLegalMoves(board, { row: r, col: c });
            for (const move of moves) {
              if (move.to.row === pos.row && move.to.col === pos.col) {
                return true;
              }
            }
          } catch {
            // ignore errors from individual piece move generation
          }
        }
      }
    }

    return false;
  } catch {
    return false;
  }
}