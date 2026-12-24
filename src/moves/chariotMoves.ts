// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position | null, color: Color): Move[] {
  if (pos === null) return [];

  const piece = board[pos.row][pos.col];
  if (piece === null) return [];
  if (piece.type !== 'chariot') return [];
  if (piece.color !== color) return [];

  const moves: Move[] = [];

  const directions = [
    { dRow: -1, dCol: 0 },
    { dRow: 1, dCol: 0 },
    { dRow: 0, dCol: -1 },
    { dRow: 0, dCol: 1 },
  ];

  for (const { dRow, dCol } of directions) {
    let r = pos.row + dRow;
    let c = pos.col + dCol;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const target = board[r][c];

      if (target === null) {
        moves.push({ from: { row: pos.row, col: pos.col }, to: { row: r, col: c } });
      } else {
        if (target.color !== color) {
          moves.push({ from: { row: pos.row, col: pos.col }, to: { row: r, col: c } });
        }
        break;
      }

      r += dRow;
      c += dCol;
    }
  }

  return moves;
}