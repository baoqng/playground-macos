// bloom-deps:
import { Board, Position, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece === undefined) return [];
  if (piece.type !== 'chariot') return [];

  const moves: Move[] = [];

  const directions = [
    { dr: -1, dc: 0 }, // up
    { dr: 1, dc: 0 },  // down
    { dr: 0, dc: -1 }, // left
    { dr: 0, dc: 1 },  // right
  ];

  for (const { dr, dc } of directions) {
    let r = pos.row + dr;
    let c = pos.col + dc;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const target = board[r][c];

      if (target === null) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: r, col: c },
          captured: null,
        });
      } else if (target.color !== piece.color) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: r, col: c },
          captured: target,
        });
        break;
      } else {
        // own color, stop without adding
        break;
      }

      r += dr;
      c += dc;
    }
  }

  return moves;
}