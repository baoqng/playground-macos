// bloom-deps:
import { BoardGrid, Move } from '../types';

export function applyMove(board: BoardGrid, move: Move): BoardGrid {
  const { from, to } = move;

  if (from.row < 0 || from.row > 9 || from.col < 0 || from.col > 8) {
    throw new Error('Invalid move position');
  }
  if (to.row < 0 || to.row > 9 || to.col < 0 || to.col > 8) {
    throw new Error('Invalid move position');
  }

  const newBoard: BoardGrid = board.map(row =>
    row.map(cell =>
      cell === null ? null : { type: cell.type, color: cell.color }
    )
  );

  const piece = newBoard[from.row][from.col];
  newBoard[to.row][to.col] = piece === null ? null : { type: piece.type, color: piece.color };
  newBoard[from.row][from.col] = null;

  return newBoard;
}