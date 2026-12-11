// bloom-deps:
import { Board, Color } from './types';
import { findGeneral } from './findGeneral';
import { getPseudoLegalMoves } from './moves/getPseudoLegalMoves';

export function isInCheck(board: Board, color: Color): boolean {
  let generalPos;
  try {
    generalPos = findGeneral(board, color);
  } catch (err) {
    console.error('isInCheck: error finding general', err);
    return false;
  }

  if (generalPos === null) {
    return false;
  }

  const opponent: Color = color === 'red' ? 'black' : 'red';

  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const cell = board[r]?.[c];
      if (cell === null || cell === undefined) {
        continue;
      }
      if (cell.color !== opponent) {
        continue;
      }

      let moves;
      try {
        moves = getPseudoLegalMoves(board, { row: r, col: c });
      } catch (err) {
        console.error(`isInCheck: error getting pseudo-legal moves for piece at [${r}][${c}]`, err);
        continue;
      }

      if (!moves) {
        continue;
      }

      for (const move of moves) {
        if (
          move.to.row === generalPos.row &&
          move.to.col === generalPos.col
        ) {
          return true;
        }
      }
    }
  }

  return false;
}