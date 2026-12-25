// bloom-deps:
import { Board, Move } from '../types';

export function applyMove(board: Board, move: Move): Board {
  const newBoard: Board = board.map(row =>
    row.map(cell =>
      cell === null ? null : { type: cell.type, color: cell.color }
    )
  );

  const piece = newBoard[move.from.row][move.from.col];
  newBoard[move.to.row][move.to.col] = piece;
  newBoard[move.from.row][move.from.col] = null;

  return newBoard;
}