// bloom-deps:
import { Board } from '../types';

export function cloneBoard(board: Board): Board {
  return board.map(row =>
    row.map(cell =>
      cell === null ? null : { type: cell.type, color: cell.color }
    )
  );
}