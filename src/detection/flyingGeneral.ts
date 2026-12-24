// bloom-deps:
import { Board } from '../types';

export function isFlyingGeneral(board: Board): boolean {
  let redPos: { row: number; col: number } | null = null;
  let blackPos: { row: number; col: number } | null = null;

  // Find red general in rows 7,8,9 cols 3,4,5
  outer_red:
  for (const row of [7, 8, 9]) {
    for (const col of [3, 4, 5]) {
      const piece = board[row][col];
      if (piece !== null && piece.type === 'general' && piece.color === 'red') {
        redPos = { row, col };
        break outer_red;
      }
    }
  }

  // Find black general in rows 0,1,2 cols 3,4,5
  outer_black:
  for (const row of [0, 1, 2]) {
    for (const col of [3, 4, 5]) {
      const piece = board[row][col];
      if (piece !== null && piece.type === 'general' && piece.color === 'black') {
        blackPos = { row, col };
        break outer_black;
      }
    }
  }

  if (redPos === null || blackPos === null) {
    return false;
  }

  if (redPos.col !== blackPos.col) {
    return false;
  }

  const col = redPos.col;

  for (let r = blackPos.row + 1; r <= redPos.row - 1; r++) {
    if (board[r][col] !== null) {
      return false;
    }
  }

  return true;
}