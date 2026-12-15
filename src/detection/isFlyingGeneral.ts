// bloom-deps:
import { BoardState } from '../types';
import { findGeneralPosition } from './findGeneralPosition';

export function isFlyingGeneral(board: BoardState): boolean {
  const redGeneral = findGeneralPosition(board, 'red');
  const blackGeneral = findGeneralPosition(board, 'black');

  if (redGeneral === null || blackGeneral === null) {
    return false;
  }

  if (redGeneral.col !== blackGeneral.col) {
    return false;
  }

  const col = redGeneral.col;
  const startRow = blackGeneral.row + 1;
  const endRow = redGeneral.row - 1;

  for (let row = startRow; row <= endRow; row++) {
    if (board[row][col] !== null) {
      return false;
    }
  }

  return true;
}