// bloom-deps:
import { BoardType } from '../types';

export function isFlyingGeneral(board: BoardType): boolean {
  let blackGeneralRow: number | null = null;
  let blackGeneralCol: number | null = null;

  for (let r = 0; r <= 2; r++) {
    for (let c = 3; c <= 5; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.type === 'general' && piece.color === 'black') {
        blackGeneralRow = r;
        blackGeneralCol = c;
      }
    }
  }

  if (blackGeneralRow === null || blackGeneralCol === null) {
    return false;
  }

  let redGeneralRow: number | null = null;
  let redGeneralCol: number | null = null;

  for (let r = 7; r <= 9; r++) {
    for (let c = 3; c <= 5; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.type === 'general' && piece.color === 'red') {
        redGeneralRow = r;
        redGeneralCol = c;
      }
    }
  }

  if (redGeneralRow === null || redGeneralCol === null) {
    return false;
  }

  if (blackGeneralCol !== redGeneralCol) {
    return false;
  }

  for (let r = blackGeneralRow + 1; r <= redGeneralRow - 1; r++) {
    if (board[r][blackGeneralCol] !== null) {
      return false;
    }
  }

  return true;
}