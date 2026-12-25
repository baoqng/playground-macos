// bloom-deps:
import { Board, Position } from '../types';

export function getChariotMoves(board: Board, pos: Position): Position[] {
  if (!pos || !board) return [];

  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) return [];

  const piece = board[row]?.[col];
  if (!piece || piece.type !== 'chariot') return [];

  const results: Position[] = [];

  const directions: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (const [dr, dc] of directions) {
    let r = row + dr;
    let c = col + dc;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const cell = board[r]?.[c];

      if (cell === undefined) break;

      if (cell === null) {
        results.push({ row: r, col: c });
      } else {
        if (cell.color !== piece.color) {
          results.push({ row: r, col: c });
        }
        break;
      }

      r += dr;
      c += dc;
    }
  }

  return results;
}