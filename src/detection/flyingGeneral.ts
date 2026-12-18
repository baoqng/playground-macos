// bloom-deps:
import { Piece } from '../types';
import { findGeneralPosition } from './findGeneral';

export function isFlyingGeneralViolation(board: (Piece | null)[][]): boolean {
  const redGeneral = findGeneralPosition(board, 'red');
  const blackGeneral = findGeneralPosition(board, 'black');

  if (redGeneral === null || blackGeneral === null) {
    return false;
  }

  if (redGeneral.col !== blackGeneral.col) {
    return false;
  }

  const col = redGeneral.col;
  const topRow = blackGeneral.row;
  const bottomRow = redGeneral.row;

  for (let r = topRow + 1; r < bottomRow; r++) {
    if (board[r][col] !== null) {
      return false;
    }
  }

  return true;
}