// bloom-deps:
import { Board, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getBishopMoves(
  board: Board,
  pos: { row: number; col: number },
  color: Color
): Move[] {
  const moves: Move[] = [];
  const { row, col } = pos;

  const directions = [
    { dr: 1, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: -1, dc: 1 },
    { dr: -1, dc: -1 },
  ];

  for (const { dr, dc } of directions) {
    let r = row + dr;
    let c = col + dc;

    while (isInBounds(r, c)) {
      const target = board[r][c];

      if (target === null) {
        moves.push({
          from: { row, col },
          to: { row: r, col: c },
        });
      } else if (target.color !== color) {
        moves.push({
          from: { row, col },
          to: { row: r, col: c },
        });
        break;
      } else {
        break;
      }

      r += dr;
      c += dc;
    }
  }

  return moves;
}