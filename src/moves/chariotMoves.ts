// bloom-deps:
import { Board, Position, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'chariot') {
    return [];
  }

  const moves: Move[] = [];
  const color = piece.color;

  const directions = [
    { dRow: -1, dCol: 0 }, // Up
    { dRow: 1, dCol: 0 },  // Down
    { dRow: 0, dCol: -1 }, // Left
    { dRow: 0, dCol: 1 },  // Right
  ];

  for (const { dRow, dCol } of directions) {
    let r = pos.row + dRow;
    let c = pos.col + dCol;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const target = board[r][c];

      if (target === null) {
        moves.push({ from: { row: pos.row, col: pos.col }, to: { row: r, col: c } });
      } else if (target.color !== color) {
        moves.push({ from: { row: pos.row, col: pos.col }, to: { row: r, col: c } });
        break;
      } else {
        break;
      }

      r += dRow;
      c += dCol;
    }
  }

  return moves;
}