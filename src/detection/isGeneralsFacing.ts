// bloom-deps:
import { Piece } from '../types';

export function isGeneralsFacing(board: (Piece | null)[][] | null): boolean {
  if (board === null) return false;
  if (!Array.isArray(board)) return false;
  if (board.length !== 10) return false;
  for (let i = 0; i < 10; i++) {
    if (!Array.isArray(board[i])) return false;
    if (board[i].length !== 9) return false;
  }

  let blackGeneralRow = -1;
  let blackGeneralCol = -1;
  for (let r = 0; r <= 2; r++) {
    for (let c = 3; c <= 5; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.type === 'general' && piece.color === 'black') {
        blackGeneralRow = r;
        blackGeneralCol = c;
      }
    }
  }
  if (blackGeneralRow === -1) return false;

  let redGeneralRow = -1;
  let redGeneralCol = -1;
  for (let r = 7; r <= 9; r++) {
    for (let c = 3; c <= 5; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.type === 'general' && piece.color === 'red') {
        redGeneralRow = r;
        redGeneralCol = c;
      }
    }
  }
  if (redGeneralRow === -1) return false;

  if (blackGeneralCol !== redGeneralCol) return false;

  for (let r = blackGeneralRow + 1; r <= redGeneralRow - 1; r++) {
    if (board[r][blackGeneralCol] !== null) return false;
  }

  return true;
}