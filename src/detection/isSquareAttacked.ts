// bloom-deps:
import { Board, Position, Color } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function isSquareAttacked(board: Board, targetPos: Position, attackingColor: Color): boolean {
  if (!board || !Array.isArray(board)) {
    throw new Error('Invalid board dimensions or not rectangular');
  }

  const numRows = board.length;
  if (numRows < 8) {
    throw new Error('Invalid board dimensions or not rectangular');
  }

  for (let r = 0; r < numRows; r++) {
    if (!Array.isArray(board[r]) || board[r].length < 8) {
      throw new Error('Invalid board dimensions or not rectangular');
    }
  }

  if (!isInBounds(targetPos.row, targetPos.col)) {
    throw new Error('targetPos is out of bounds');
  }

  const { row: tRow, col: tCol } = targetPos;

  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      const piece = board[r][c];
      if (piece === null || piece.color !== attackingColor) {
        continue;
      }

      switch (piece.type) {
        case 'pawn': {
          if (attackingColor === 'white') {
            // White pawn attacks [R+1][C-1] and [R+1][C+1]
            if (tRow === r + 1 && (tCol === c - 1 || tCol === c + 1)) {
              return true;
            }
          } else {
            // Black pawn attacks [R-1][C-1] and [R-1][C+1]
            if (tRow === r - 1 && (tCol === c - 1 || tCol === c + 1)) {
              return true;
            }
          }
          break;
        }

        case 'knight': {
          const knightMoves = [
            [r - 2, c - 1],
            [r - 2, c + 1],
            [r - 1, c - 2],
            [r - 1, c + 2],
            [r + 1, c - 2],
            [r + 1, c + 2],
            [r + 2, c - 1],
            [r + 2, c + 1],
          ];
          for (const [nr, nc] of knightMoves) {
            if (isInBounds(nr, nc) && nr === tRow && nc === tCol) {
              return true;
            }
          }
          break;
        }

        case 'bishop': {
          const diagonalDirs = [
            [-1, -1],
            [-1, 1],
            [1, -1],
            [1, 1],
          ];
          for (const [dr, dc] of diagonalDirs) {
            let nr = r + dr;
            let nc = c + dc;
            while (isInBounds(nr, nc)) {
              if (nr === tRow && nc === tCol) {
                return true;
              }
              if (board[nr][nc] !== null) {
                break;
              }
              nr += dr;
              nc += dc;
            }
          }
          break;
        }

        case 'rook': {
          const orthoDirs = [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
          ];
          for (const [dr, dc] of orthoDirs) {
            let nr = r + dr;
            let nc = c + dc;
            while (isInBounds(nr, nc)) {
              if (nr === tRow && nc === tCol) {
                return true;
              }
              if (board[nr][nc] !== null) {
                break;
              }
              nr += dr;
              nc += dc;
            }
          }
          break;
        }

        case 'queen': {
          const queenDirs = [
            [-1, -1],
            [-1, 1],
            [1, -1],
            [1, 1],
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
          ];
          for (const [dr, dc] of queenDirs) {
            let nr = r + dr;
            let nc = c + dc;
            while (isInBounds(nr, nc)) {
              if (nr === tRow && nc === tCol) {
                return true;
              }
              if (board[nr][nc] !== null) {
                break;
              }
              nr += dr;
              nc += dc;
            }
          }
          break;
        }

        case 'king': {
          const kingMoves = [
            [r - 1, c - 1],
            [r - 1, c],
            [r - 1, c + 1],
            [r, c - 1],
            [r, c + 1],
            [r + 1, c - 1],
            [r + 1, c],
            [r + 1, c + 1],
          ];
          for (const [nr, nc] of kingMoves) {
            if (isInBounds(nr, nc) && nr === tRow && nc === tCol) {
              return true;
            }
          }
          break;
        }

        default:
          break;
      }
    }
  }

  return false;
}