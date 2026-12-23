// bloom-deps:
import { Board } from '../types';
import { findGeneral } from './findGeneral';

export function areGeneralsFacing(board: Board): boolean {
  const redGeneral = findGeneral(board, 'red');
  const blackGeneral = findGeneral(board, 'black');

  if (redGeneral === null || blackGeneral === null) {
    return false;
  }

  if (redGeneral.col !== blackGeneral.col) {
    return false;
  }

  for (let r = blackGeneral.row + 1; r < redGeneral.row; r++) {
    if (board[r][redGeneral.col] !== null) {
      return false;
    }
  }

  return true;
}