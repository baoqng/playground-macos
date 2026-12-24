// bloom-deps:
import { Board, Position, Move } from '../types';

export function getCannonMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (piece === null || piece.type !== 'cannon') {
    return [];
  }

  const moves: Move[] = [];
  const { row, col } = pos;
  const color = piece.color;

  const directions: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of directions) {
    let r = row + dr;
    let c = col + dc;
    let foundScreen = false;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const cell = board[r][c];

      if (!foundScreen) {
        // Phase 1: before screen
        if (cell === null) {
          moves.push({ from: { row, col }, to: { row: r, col: c } });
        } else {
          // This cell is the screen; don't add it, switch to phase 2
          foundScreen = true;
        }
      } else {
        // Phase 2: after screen
        if (cell === null) {
          // skip empty cells
        } else {
          // Found a piece beyond the screen
          if (cell.color !== color) {
            // Opposite color: capture move
            moves.push({ from: { row, col }, to: { row: r, col: c } });
          }
          // Either way, stop this ray
          break;
        }
      }

      r += dr;
      c += dc;
    }
  }

  return moves;
}