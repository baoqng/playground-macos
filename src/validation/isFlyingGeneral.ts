// bloom-deps:
import { Board, Color, PieceType } from '../types';

export function isFlyingGeneral(board: Board): boolean {
  let redRow = -1;
  let redCol = -1;
  let blackRow = -1;
  let blackCol = -1;

  for (let row = 7; row <= 9; row++) {
    for (let col = 3; col <= 5; col++) {
      const cell = board[row]?.[col];
      if (cell && cell.type === PieceType.GENERAL && cell.color === Color.RED) {
        redRow = row;
        redCol = col;
      }
    }
  }

  for (let row = 0; row <= 2; row++) {
    for (let col = 3; col <= 5; col++) {
      const cell = board[row]?.[col];
      if (cell && cell.type === PieceType.GENERAL && cell.color === Color.BLACK) {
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
  for (let row = blackRow + 1; row < redRow; row++) {
    if (board[row]?.[col] !== null && board[row]?.[col] !== undefined) {
      return false;
    }
  }

  return true;
}