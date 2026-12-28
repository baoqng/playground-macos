// bloom-deps:
import { Board, Move } from '../types';

export function applyMove(board: Board, move: Move): Board {
  const deepCopy: Board = board.map(row =>
    row.map(cell =>
      cell === null ? null : { color: cell.color, type: cell.type }
    )
  );

  const piece = board[move.from.row][move.from.col];

  if (piece === null) {
    return deepCopy;
  }

  deepCopy[move.from.row][move.from.col] = null;
  deepCopy[move.to.row][move.to.col] = { color: piece.color, type: piece.type };

  return deepCopy;
}