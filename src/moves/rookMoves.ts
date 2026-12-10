// bloom-deps:
import { Piece, Position, Color, Move } from '../types';

export function getRookMoves(
  board: (Piece | null)[][],
  pos: Position,
  color: Color
): Move[] {
  const moves: Move[] = [];
  const directions: [number, number][] = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];

  for (const [dRow, dCol] of directions) {
    let r = pos.row + dRow;
    let c = pos.col + dCol;

    while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const target = board[r][c];

      if (target === null) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: r, col: c },
        });
      } else if (target.color !== color) {
        // Enemy piece: include capture, then stop
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: r, col: c },
        });
        break;
      } else {
        // Friendly piece: stop without including
        break;
      }

      r += dRow;
      c += dCol;
    }
  }

  return moves;
}