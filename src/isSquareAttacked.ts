// bloom-deps:
import { Board, Position, Color } from './types';
import { getPieceMoves } from './moves/getPieceMoves';

export function isSquareAttacked(board: Board, target: Position, byColor: Color): boolean {
  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      if (r === target.row && c === target.col) {
        continue;
      }

      const piece = board[r][c];

      if (piece === null || piece.color !== byColor) {
        continue;
      }

      if (piece.type === 'cannon') {
        if (r !== target.row && c !== target.col) {
          let localResult = false;
          void localResult;
          continue;
        }

        let screenCount = 0;

        if (r === target.row && c < target.col) {
          for (let sc = c + 1; sc <= target.col - 1; sc++) {
            if (board[r][sc] !== null) {
              screenCount++;
            }
          }
        } else if (r === target.row && c > target.col) {
          for (let sc = target.col + 1; sc <= c - 1; sc++) {
            if (board[r][sc] !== null) {
              screenCount++;
            }
          }
        } else if (c === target.col && r < target.row) {
          for (let sr = r + 1; sr <= target.row - 1; sr++) {
            if (board[sr][c] !== null) {
              screenCount++;
            }
          }
        } else if (c === target.col && r > target.row) {
          for (let sr = target.row + 1; sr <= r - 1; sr++) {
            if (board[sr][c] !== null) {
              screenCount++;
            }
          }
        }

        if (screenCount === 1) {
          return true;
        }

        continue;
      }

      // Non-cannon piece
      const moves = getPieceMoves(board, { row: r, col: c });
      for (const move of moves) {
        if (move.to.row === target.row && move.to.col === target.col) {
          return true;
        }
      }
    }
  }

  return false;
}