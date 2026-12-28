// bloom-deps:
import { Board } from '../types';
import { findGeneral } from './findGeneral';

export function isGeneralsFacing(board: Board): boolean {
  const redGeneral = findGeneral(board, 'red');
  const blackGeneral = findGeneral(board, 'black');

  if (redGeneral === null || blackGeneral === null) {
    return false;
  }

  if (redGeneral.col !== blackGeneral.col) {
    return false;
  }

  const col = redGeneral.col;
  const startRow = blackGeneral.row + 1;
  const endRow = redGeneral.row - 1;

  for (let r = startRow; r <= endRow; r++) {
    if (board[r][col] !== null) {
      return false;
    }
  }

  return true;
}