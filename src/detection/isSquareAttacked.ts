// bloom-deps:
import { BoardGrid, Position, Color } from '../types';
import { getPseudoLegalMoves } from '../moves/pseudoLegalMoves';

export function isSquareAttacked(board: BoardGrid, target: Position, byColor: Color): boolean {
  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      if (piece === null || piece.color !== byColor) {
        continue;
      }
      const moves = getPseudoLegalMoves(board, { row: r, col: c });
      for (const move of moves) {
        if (move.row === target.row && move.col === target.col) {
          return true;
        }
      }
    }
  }
  return false;
}