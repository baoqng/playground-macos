// bloom-deps:
import { Piece, Position } from '../types';

export function getChariotMoves(board: (Piece | null)[][], pos: Position): Position[] {
  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'chariot') {
    return [];
  }

  const color = piece.color;
  const moves: Position[] = [];

  const directions: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of directions) {
    let r = pos.row + dr;
    let c = pos.col + dc;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const target = board[r][c];
      if (target === null) {
        moves.push({ row: r, col: c });
      } else {
        if (target.color !== color) {
          moves.push({ row: r, col: c });
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return moves;
}