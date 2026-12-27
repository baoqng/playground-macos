// bloom-deps:
import { Piece } from '../types';
import { findGeneral } from './findGeneral';

export function isFlyingGeneralViolation(board: (Piece | null)[][]): boolean {
  const blackGeneral = findGeneral(board, 'black');
  const redGeneral = findGeneral(board, 'red');

  if (blackGeneral === null || redGeneral === null) {
    return false;
  }

  if (blackGeneral.col !== redGeneral.col) {
    return false;
  }

  const minRow = Math.min(blackGeneral.row, redGeneral.row);
  const maxRow = Math.max(blackGeneral.row, redGeneral.row);

  for (let r = minRow + 1; r < maxRow; r++) {
    if (board[r][blackGeneral.col] !== null) {
      return false;
    }
  }

  return true;
}