// bloom-deps:
import { Piece, Square, Color, Move } from '../types';

export function getRookMoves(board: (Piece | null)[][], from: Square, color: Color): Move[] {
  const moves: Move[] = [];
  const directions: [number, number][] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  for (const [dr, dc] of directions) {
    let r = from.row + dr;
    let c = from.col + dc;

    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const target = board[r][c];

      if (target === null) {
        moves.push({ from, to: { row: r, col: c } });
      } else {
        if (target.color !== color) {
          moves.push({ from, to: { row: r, col: c } });
        }
        break;
      }

      r += dr;
      c += dc;
    }
  }

  return moves;
}