// bloom-deps:
import { Piece, Position } from '../types';

export function getCannonMoves(board: (Piece | null)[][], pos: Position): Position[] {
  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'cannon') {
    return [];
  }

  const moves: Position[] = [];
  const directions: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of directions) {
    let r = pos.row + dr;
    let c = pos.col + dc;
    let screenFound = false;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const cell = board[r][c];

      if (!screenFound) {
        // Phase 1: before screen
        if (cell === null) {
          moves.push({ row: r, col: c });
        } else {
          // Found the screen piece
          screenFound = true;
        }
      } else {
        // Phase 2: after screen
        if (cell !== null) {
          if (cell.color !== piece.color) {
            moves.push({ row: r, col: c });
          }
          break;
        }
      }

      r += dr;
      c += dc;
    }
  }

  return moves;
}