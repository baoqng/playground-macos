// bloom-deps:
import { BoardState } from '../types';

export function isFlyingGeneral(board: BoardState): boolean {
  let redRow = -1;
  let redCol = -1;
  let blackRow = -1;
  let blackCol = -1;

  for (let row = 0; row <= 2; row++) {
    for (let col = 3; col <= 5; col++) {
      const cell = board[row][col];
      if (cell !== null && cell.color === 'red' && cell.type === 'general') {
        redRow = row;
        redCol = col;
      }
    }
  }

  for (let row = 7; row <= 9; row++) {
    for (let col = 3; col <= 5; col++) {
      const cell = board[row][col];
      if (cell !== null && cell.color === 'black' && cell.type === 'general') {
        blackRow = row;
        blackCol = col;
      }
    }
  }

  if (redRow === -1 || blackRow === -1) {
    return false;
  }

  if (redCol !== blackCol) {
    return false;
  }

  const col = redCol;
  for (let n = redRow + 1; n <= blackRow - 1; n++) {
    if (board[n][col] !== null) {
      return false;
    }
  }

  return true;
}