// bloom-deps:
import { BoardState } from '../types';

export function cloneBoard(board: BoardState): BoardState {
  return board.map(row =>
    row.map(cell =>
      cell === null ? null : { type: cell.type, color: cell.color }
    )
  );
}