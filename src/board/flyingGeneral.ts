// bloom-deps:
import { Board } from '../types';
import { findGeneral } from './findGeneral';

export function isFlyingGeneralViolation(board: Board): boolean {
  const blackGeneral = findGeneral(board, 'black');
  const redGeneral = findGeneral(board, 'red');

  if (blackGeneral === null || redGeneral === null) {
    return false;
  }

  if (blackGeneral.col !== redGeneral.col) {
    return false;
  }

  const col = blackGeneral.col;
  for (let row = blackGeneral.row + 1; row <= redGeneral.row - 1; row++) {
    if (board[row][col] !== null) {
      return false;
    }
  }

  return true;
}