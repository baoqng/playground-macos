// bloom-deps:
import { Board } from '../types';
import { findGeneralPosition } from './findGeneral';

export function isFlyingGeneral(board: Board): boolean {
  const redGeneral = findGeneralPosition(board, 'red');
  const blackGeneral = findGeneralPosition(board, 'black');

  if (redGeneral === null || blackGeneral === null) {
    return false;
  }

  if (redGeneral.col !== blackGeneral.col) {
    return false;
  }

  const sharedCol = redGeneral.col;
  const topRow = Math.min(redGeneral.row, blackGeneral.row);
  const bottomRow = Math.max(redGeneral.row, blackGeneral.row);

  for (let r = topRow + 1; r < bottomRow; r++) {
    if (board[r][sharedCol] !== null) {
      return false;
    }
  }

  return true;
}