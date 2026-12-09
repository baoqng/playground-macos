// bloom-deps:
import { Piece, Color, Square, PieceType } from '../types';

export function findKing(board: (Piece | null)[][], color: Color): Square {
  const kingsFound: Square[] = [];

  for (let row = 0; row < board.length; row++) {
    const rowArr = board[row];
    for (let col = 0; col < rowArr.length; col++) {
      const piece = rowArr[col];
      if (piece !== null && piece.type === PieceType.King && piece.color === color) {
        kingsFound.push({ row, col });
      }
    }
  }

  if (kingsFound.length === 0) {
    throw new Error(`No king of color ${color} found on the board`);
  }

  if (kingsFound.length > 1) {
    throw new Error(`Multiple kings of color ${color} found on the board`);
  }

  return kingsFound[0];
}