// bloom-deps:
import { Piece, Color, Move } from '../types';

export function getChariotMoves(
  board: (Piece | null)[][],
  row: number,
  col: number,
  color: Color
): Move[] {
  // Validate bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece at position
  const piece = board[row][col];
  if (!piece || piece.type !== 'chariot' || piece.color !== color) {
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
    let n = 1;
    while (true) {
      const newRow = row + dr * n;
      const newCol = col + dc * n;

      // Check board boundaries
      if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
        break;
      }

      const target = board[newRow][newCol];

      if (target === null) {
        // Empty cell: add move and continue
        moves.push({
          from: { row, col },
          to: { row: newRow, col: newCol },
        });
        n++;
      } else if (target.color !== color) {
        // Opposite color: capture and stop
        moves.push({
          from: { row, col },
          to: { row: newRow, col: newCol },
        });
        break;
      } else {
        // Same color: stop without adding
        break;
      }
    }
  }

  return moves;
}