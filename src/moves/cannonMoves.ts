// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getCannonMoves(board: Board, pos: Position, color: Color): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];
  if (piece === null || piece.type !== 'cannon') {
    return [];
  }

  const moves: Move[] = [];
  const directions: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of directions) {
    let hasPlatform = false;
    let n = 1;

    while (true) {
      const newRow = pos.row + dr * n;
      const newCol = pos.col + dc * n;

      if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
        break;
      }

      const cell = board[newRow][newCol];

      if (!hasPlatform) {
        // Phase 1
        if (cell === null) {
          moves.push({ from: { row: pos.row, col: pos.col }, to: { row: newRow, col: newCol } });
        } else {
          // Occupied: becomes platform, switch to phase 2
          hasPlatform = true;
        }
      } else {
        // Phase 2
        if (cell === null) {
          // Skip
        } else {
          // Occupied piece
          if (cell.color !== piece.color) {
            // Opponent: capture and stop
            moves.push({ from: { row: pos.row, col: pos.col }, to: { row: newRow, col: newCol } });
          }
          // Either way, stop this ray
          break;
        }
      }

      n++;
    }
  }

  return moves;
}