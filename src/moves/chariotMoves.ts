// bloom-deps:
import { Board, Position, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'chariot') {
    return [];
  }

  const moves: Move[] = [];
  const { row, col } = pos;
  const color = piece.color;

  const directions = [
    { dr: -1, dc: 0 }, // up
    { dr: 1, dc: 0 },  // down
    { dr: 0, dc: -1 }, // left
    { dr: 0, dc: 1 },  // right
  ];

  for (const { dr, dc } of directions) {
    let r = row + dr;
    let c = col + dc;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const target = board[r][c];

      if (target === null) {
        moves.push({ from: { row, col }, to: { row: r, col: c } });
      } else if (target.color !== color) {
        moves.push({ from: { row, col }, to: { row: r, col: c } });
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