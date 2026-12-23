// bloom-deps:
import { Board, Position } from '../types';

export function getChariotMoves(board: Board, pos: Position): Position[] {
  // Check bounds
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];

  // Must be a Chariot
  if (piece === null || piece.type !== 'chariot') {
    return [];
  }

  const color = piece.color;
  const results: Position[] = [];

  // Define 4 orthogonal directions: [rowDelta, colDelta]
  const directions = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of directions) {
    let n = 1;
    while (true) {
      const newRow = pos.row + dr * n;
      const newCol = pos.col + dc * n;

      // Check board bounds
      if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
        break;
      }

      const target = board[newRow][newCol];

      if (target === null) {
        // Empty square — add and continue
        results.push({ row: newRow, col: newCol });
      } else if (target.color !== color) {
        // Opponent piece — add and stop
        results.push({ row: newRow, col: newCol });
        break;
      } else {
        // Same color piece — stop without adding
        break;
      }

      n++;
    }
  }

  return results;
}