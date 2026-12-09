// bloom-deps:
import { Piece, Square, Color, Move } from '../types';

export function getKingBasicMoves(
  board: (Piece | null)[][],
  from: Square,
  color: Color
): Move[] {
  const moves: Move[] = [];
  const offsets = [-1, 0, 1];

  for (const rowOffset of offsets) {
    for (const colOffset of offsets) {
      if (rowOffset === 0 && colOffset === 0) {
        continue;
      }

      const toRow = from.row + rowOffset;
      const toCol = from.col + colOffset;

      if (toRow < 0 || toRow > 7 || toCol < 0 || toCol > 7) {
        continue;
      }

      const targetPiece = board[toRow][toCol];

      if (targetPiece !== null && targetPiece.color === color) {
        continue;
      }

      const move: Move = {
        from: { row: from.row, col: from.col },
        to: { row: toRow, col: toCol },
      };

      moves.push(move);
    }
  }

  return moves;
}