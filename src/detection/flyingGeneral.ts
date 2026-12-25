// bloom-deps:
import { Board } from '../types';
import { findGeneral } from './findGeneral';

export function isFlyingGeneralViolation(board: Board): boolean {
  const redGeneral = findGeneral(board, 'red');
  const blackGeneral = findGeneral(board, 'black');

  if (redGeneral === null || blackGeneral === null) {
    return false;
  }

  if (redGeneral.col !== blackGeneral.col) {
    return false;
  }

  const col = redGeneral.col;
  for (let r = redGeneral.row + 1; r <= blackGeneral.row - 1; r++) {
    if (board[r][col] !== null) {
      return false;
    }
  }

  return true;
}