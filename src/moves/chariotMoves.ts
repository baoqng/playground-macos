// bloom-deps:
import { BoardGrid, Position, Color } from '../types';

export function getChariotMoves(board: BoardGrid, pos: Position, color: Color): Position[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const moves: Position[] = [];

  const directions: Array<{ dRow: number; dCol: number }> = [
    { dRow: -1, dCol: 0 },
    { dRow: 1, dCol: 0 },
    { dRow: 0, dCol: -1 },
    { dRow: 0, dCol: 1 },
  ];

  for (const { dRow, dCol } of directions) {
    let r = pos.row + dRow;
    let c = pos.col + dCol;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const cell = board[r][c];
      if (cell === null) {
        moves.push({ row: r, col: c });
      } else {
        if (cell.color !== color) {
          moves.push({ row: r, col: c });
        }
        break;
      }
      r += dRow;
      c += dCol;
    }
  }

  return moves;
}