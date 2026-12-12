// bloom-deps:
import { BoardState, Piece } from '../types';

export function cloneBoard(board: BoardState): BoardState {
  return board.map((row) =>
    row.map((cell) => {
      if (cell === null) {
        return null;
      }
      return { color: cell.color, type: cell.type } as Piece;
    })
  );
}