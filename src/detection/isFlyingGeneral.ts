// bloom-deps:
import { Board } from '../types';
import { findGeneral } from './findGeneral';

export function isFlyingGeneral(board: Board): boolean {
  const redGen = findGeneral(board, 'red');
  const blackGen = findGeneral(board, 'black');

  if (redGen.col !== blackGen.col) {
    return false;
  }

  const col = redGen.col;

  for (let r = blackGen.row + 1; r <= redGen.row - 1; r++) {
    if (board[r][col] !== null) {
      return false;
    }
  }

  return true;
}