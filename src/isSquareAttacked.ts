// bloom-deps:
import { Board, Position, Color } from './types';
import { getPseudoLegalMoves } from './moves/getPseudoLegalMoves';

export function isSquareAttacked(board: Board, target: Position, byColor: Color): boolean {
  // Check via getPseudoLegalMoves for all pieces of byColor
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.color === byColor) {
        const moves = getPseudoLegalMoves(board, { row: r, col: c });
        for (const move of moves) {
          if (move.to.row === target.row && move.to.col === target.col) {
            return true;
          }
        }
      }
    }
  }

  // Flying-general direct check
  let generalRow = -1;
  let generalCol = -1;
  outerLoop:
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.type === 'general' && piece.color === byColor) {
        generalRow = r;
        generalCol = c;
        break outerLoop;
      }
    }
  }

  if (generalRow !== -1 && target.col === generalCol) {
    const gr = generalRow;
    const gc = generalCol;
    const step = target.row > gr ? 1 : -1;
    let rayBlocked = false;
    for (let k = gr + step; k !== target.row; k += step) {
      if (board[k][gc] !== null) {
        rayBlocked = true;
        break;
      }
    }
    if (!rayBlocked) {
      return true;
    }
  }

  return false;
}