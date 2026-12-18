import { Board, Position, Color } from '../types';
import { getPseudoLegalMoves } from '../moves/pseudoLegalMoves';

export function isSquareAttacked(board: Board, targetPos: Position, byColor: Color): boolean {
  if (
    targetPos.row < 0 ||
    targetPos.row > 9 ||
    targetPos.col < 0 ||
    targetPos.col > 8
  ) {
    return false;
  }

  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      if (piece === null || piece.color !== byColor) {
        continue;
      }

      // Skip cannon pseudo-legal moves for empty target squares;
      // we handle cannon attacks on empty squares separately below.
      if (piece.type === 'cannon' && board[targetPos.row][targetPos.col] === null) {
        continue;
      }

      const moves = getPseudoLegalMoves(board, { row: r, col: c });
      for (const move of moves) {
        if (move.to.row === targetPos.row && move.to.col === targetPos.col) {
          return true;
        }
      }
    }
  }

  if (board[targetPos.row][targetPos.col] === null) {
    for (let r = 0; r <= 9; r++) {
      for (let c = 0; c <= 8; c++) {
        const piece = board[r][c];
        if (piece === null || piece.color !== byColor || piece.type !== 'cannon') {
          continue;
        }

        if (r === targetPos.row && c !== targetPos.col) {
          const minCol = Math.min(c, targetPos.col);
          const maxCol = Math.max(c, targetPos.col);
          let count = 0;
          for (let col = minCol + 1; col <= maxCol - 1; col++) {
            if (board[r][col] !== null) {
              count++;
            }
          }
          if (count === 1) {
            return true;
          }
        } else if (c === targetPos.col && r !== targetPos.row) {
          const minRow = Math.min(r, targetPos.row);
          const maxRow = Math.max(r, targetPos.row);
          let count = 0;
          for (let row = minRow + 1; row <= maxRow - 1; row++) {
            if (board[row][c] !== null) {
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