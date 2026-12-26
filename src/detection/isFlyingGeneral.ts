// bloom-deps:
import { Board } from '../types';
import { findGeneral } from './findGeneral';

export function isFlyingGeneral(board: Board): boolean {
  const redGen = findGeneral(board, 'red');
  const blackGen = findGeneral(board, 'black');

  if (redGen === null || blackGen === null) {
    return false;
  }

  if (redGen.col !== blackGen.col) {
    return false;
  }

  const col = redGen.col;
  const minRow = Math.min(blackGen.row, redGen.row);
  const maxRow = Math.max(blackGen.row, redGen.row);

  for (let r = minRow + 1; r < maxRow; r++) {
    if (board[r][col] !== null) {
      return false;
    }
  }

  return true;
}