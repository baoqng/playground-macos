// bloom-deps:
import { Board } from '../types';
import { findGeneral } from '../moves/findGeneral';

export function isFlyingGeneralViolation(board: Board): boolean {
  const redGeneral = findGeneral(board, 'red');
  const blackGeneral = findGeneral(board, 'black');

  if (!redGeneral || !blackGeneral) {
    return false;
  }

  if (redGeneral.col !== blackGeneral.col) {
    return false;
  }

  const col = redGeneral.col;
  const topRow = blackGeneral.row;
  const bottomRow = redGeneral.row;

  for (let r = topRow + 1; r <= bottomRow - 1; r++) {
    if (board[r][col] !== null) {
      return false;
    }
  }

  return true;
}