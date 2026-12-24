// bloom-deps:
import { Board, Move } from '../types';

export function applyMove(board: Board, move: Move): Board {
  const { from, to } = move;

  const piece = board[from.row][from.col];

  if (piece === null) {
    return board.map(row => [...row]);
  }

  const newBoard: Board = board.map((row, rowIndex) => {
    if (rowIndex === from.row || rowIndex === to.row) {
      return [...row];
    }
    return [...row];
  });

  newBoard[from.row][from.col] = null;
  newBoard[to.row][to.col] = piece;

  return newBoard;
}