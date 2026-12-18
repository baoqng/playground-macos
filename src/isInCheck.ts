// bloom-deps:
import { Board, Color } from './types';
import { findGeneral } from './findGeneral';
import { getRawMoves } from './moves/getRawMoves';

export function isInCheck(board: Board, color: Color): boolean {
  const generalPos = findGeneral(board, color);
  if (generalPos === null) {
    return false;
  }

  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const piece = board[r][c];
      if (piece === null || piece.color === color) {
        continue;
      }

      const pos = { row: r, col: c };

      // Step 3: Check via getRawMoves
      const rawMoves = getRawMoves(board, pos);
      for (const move of rawMoves) {
        if (move.to.row === generalPos.row && move.to.col === generalPos.col) {
          return true;
        }
      }

      // Step 4: Direct per-piece-type attack check (unconditional)
      if (piece.type === 'cannon') {
        const R = r;
        const C = c;
        const GR = generalPos.row;
        const GC = generalPos.col;

        if (R === GR) {
          // Same row: count pieces between cannon and general
          const minC = Math.min(C, GC) + 1;
          const maxC = Math.max(C, GC);
          let count = 0;
          for (let col = minC; col < maxC; col++) {
            if (board[R][col] !== null) {
              count++;
            }
          }
          if (count === 1) {
            return true;
          }
        } else if (GC === C) {
          // Same column: count pieces between cannon and general
          const minR = Math.min(R, GR) + 1;
          const maxR = Math.max(R, GR);
          let count = 0;
          for (let row = minR; row < maxR; row++) {
            if (board[row][C] !== null) {
              count++;
            }
          }
          if (count === 1) {
            return true;
          }
        }
      }
    }
  }

  return false;
}