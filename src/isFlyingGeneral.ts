// bloom-deps:
import { Board } from './types';
import { findGeneral } from './findGeneral';

export function isFlyingGeneral(board: Board): boolean {
  const redGeneral = findGeneral(board, 'red');
  const blackGeneral = findGeneral(board, 'black');

  if (redGeneral === null || blackGeneral === null) {
    return false;
  }

  if (redGeneral.col !== blackGeneral.col) {
    return false;
  }

  const col = redGeneral.col;
  const minRow = Math.min(redGeneral.row, blackGeneral.row);
  const maxRow = Math.max(redGeneral.row, blackGeneral.row);

  for (let row = minRow + 1; row <= maxRow - 1; row++) {
    if (board[row][col] !== null) {
      return false;
    }
  }

  return true;
}