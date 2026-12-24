// bloom-deps:
import { Board, Position, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (piece === null || piece.type !== 'chariot') {
    return [];
  }

  const moves: Move[] = [];
  const directions = [
    { dRow: -1, dCol: 0 }, // up
    { dRow: 1, dCol: 0 },  // down
    { dRow: 0, dCol: -1 }, // left
    { dRow: 0, dCol: 1 },  // right
  ];

  for (const dir of directions) {
    let r = pos.row + dir.dRow;
    let c = pos.col + dir.dCol;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const target = board[r][c];
      if (target === null) {
        moves.push({ from: { row: pos.row, col: pos.col }, to: { row: r, col: c } });
      } else if (target.color !== piece.color) {
        moves.push({ from: { row: pos.row, col: pos.col }, to: { row: r, col: c } });
        break;
      } else {
        break;
      }
      r += dir.dRow;
      c += dir.dCol;
    }
  }

  return moves;
}