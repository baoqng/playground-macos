// bloom-deps:
import { Board } from '../types';

export function isGeneralsFacing(board: Board): boolean {
  let blackRow = -1;
  let blackCol = -1;
  let redRow = -1;
  let redCol = -1;

  // Find black general in rows 0-2, cols 3-5
  outer1:
  for (let row = 0; row <= 2; row++) {
    for (let col = 3; col <= 5; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.type === 'general' && piece.color === 'black') {
        blackRow = row;
        blackCol = col;
        break outer1;
      }
    }
  }

  // Find red general in rows 7-9, cols 3-5
  outer2:
  for (let row = 7; row <= 9; row++) {
    for (let col = 3; col <= 5; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.type === 'general' && piece.color === 'red') {
        redRow = row;
        redCol = col;
        break outer2;
      }
    }
  }

  // If either general not found, return false
  if (blackRow === -1 || redRow === -1) {
    return false;
  }

  // If not on the same column, return false
  if (blackCol !== redCol) {
    return false;
  }

  const col = blackCol;

  // Check all intervening rows
  for (let row = blackRow + 1; row < redRow; row++) {
    if (board[row][col] !== null) {
      return false;
    }
  }

  return true;
}