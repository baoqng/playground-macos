// bloom-deps:
import { BoardState, Move } from '../types';

export function applyMove(board: BoardState, move: Move): BoardState {
  const newBoard: BoardState = board.map(row =>
    row.map(cell =>
      cell === null ? null : { color: cell.color, type: cell.type }
    )
  );

  const piece = newBoard[move.from.row][move.from.col];
  newBoard[move.to.row][move.to.col] = piece;
  newBoard[move.from.row][move.from.col] = null;

  return newBoard;
}