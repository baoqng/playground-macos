// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getCannonMoves(board: Board, pos: Position, color: Color): Move[] {
  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'cannon' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];
  const BOARD_ROWS = 10;
  const BOARD_COLS = 9;

  const directions: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of directions) {
    let screenFound = false;
    let n = 1;

    while (true) {
      const row = pos.row + dr * n;
      const col = pos.col + dc * n;

      if (row < 0 || row >= BOARD_ROWS || col < 0 || col >= BOARD_COLS) {
        break;
      }

      const target = board[row][col];

      if (!screenFound) {
        // Phase 1: no screen yet
        if (target === null) {
          moves.push({ from: { row: pos.row, col: pos.col }, to: { row, col } });
        } else {
          // This piece becomes the screen
          screenFound = true;
        }
      } else {
        // Phase 2: screen found
        if (target === null) {
          // Skip, cannot land here
        } else {
          // Check if enemy
          if (target.color !== piece.color) {
            moves.push({ from: { row: pos.row, col: pos.col }, to: { row, col } });
          }
          // Stop this direction regardless (enemy or friendly)
          break;
        }
      }

      n++;
    }
  }

  return moves;
}