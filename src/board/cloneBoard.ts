// bloom-deps:
import { Board, Piece } from '../types';

export function cloneBoard(board: Board): Board {
  return board.map(row =>
    row.map(cell => {
      if (cell === null) return null;
      return { type: cell.type, color: cell.color } as Piece;
    })
  );
}