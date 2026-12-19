// bloom-deps:
import { Board } from '../types';
import { findGeneral } from './findGeneral';

export function isFlyingGeneral(board: Board): boolean {
  const redGeneral = findGeneral(board, 'red');
  const blackGeneral = findGeneral(board, 'black');

  if (redGeneral === null || blackGeneral === null) {
    return false;
  }

  const rR = redGeneral.row;
  const rC = redGeneral.col;
  const bR = blackGeneral.row;
  const bC = blackGeneral.col;

  if (rC !== bC) {
    return false;
  }

  for (let row = bR + 1; row <= rR - 1; row++) {
    if (board[row][rC] !== null) {
      return false;
    }
  }

  return true;
}