// bloom-deps:
import { Piece, Position, Color } from '../types';

export function getChariotMoves(
  board: (Piece | null)[][],
  pos: Position,
  color: Color
): Position[] {
  const { row, col } = pos;

  // If pos is outside board bounds, return []
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const moves: Position[] = [];

  // Define the four orthogonal directions: [rowDelta, colDelta]
  const directions: [number, number][] = [
    [-1, 0], // Up
    [1, 0],  // Down
    [0, -1], // Left
    [0, 1],  // Right
  ];

  for (const [dr, dc] of directions) {
    let r = row + dr;
    let c = col + dc;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const cell = board[r][c];

      if (cell === null) {
        // Empty cell: add and continue
        moves.push({ row: r, col: c });
      } else if (cell.color !== color) {
        // Opponent piece: add and stop
        moves.push({ row: r, col: c });
        break;
      } else {
        // Same color piece: stop without adding
        break;
      }

      r += dr;
      c += dc;
    }
  }

  return moves;
}