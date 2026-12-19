// bloom-deps:
import { Board, Move } from './types';

export function applyMove(board: Board, move: Move): Board {
  const fromRow = move.from.row;
  const fromCol = move.from.col;
  const toRow = move.to.row;
  const toCol = move.to.col;

  const deepCopy = (): Board => {
    return board.map(row => [...row]);
  };

  if (
    fromRow < 0 || fromRow > 9 || fromCol < 0 || fromCol > 8 ||
    toRow < 0 || toRow > 9 || toCol < 0 || toCol > 8
  ) {
    return deepCopy();
  }

  if (board[fromRow][fromCol] === null) {
    return deepCopy();
  }

  const newBoard = deepCopy();
  const piece = newBoard[fromRow][fromCol];
  newBoard[fromRow][fromCol] = null;
  newBoard[toRow][toCol] = piece;

  return newBoard;
}