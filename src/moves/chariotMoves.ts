// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position, color: Color): Move[] {
  if (
    pos.row < 0 || pos.row > 9 ||
    pos.col < 0 || pos.col > 8
  ) {
    return [];
  }

  const piece = board[pos.row][pos.col];
  if (piece === null || piece.type !== 'chariot' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  const directions: Array<{ dRow: number; dCol: number }> = [
    { dRow: -1, dCol: 0 },
    { dRow: 1, dCol: 0 },
    { dRow: 0, dCol: -1 },
    { dRow: 0, dCol: 1 },
  ];

  for (const { dRow, dCol } of directions) {
    let n = 1;
    while (true) {
      const tRow = pos.row + dRow * n;
      const tCol = pos.col + dCol * n;

      if (tRow < 0 || tRow > 9 || tCol < 0 || tCol > 8) {
        break;
      }

      const target = board[tRow][tCol];

      if (target === null) {
        moves.push({ from: { row: pos.row, col: pos.col }, to: { row: tRow, col: tCol } });
        n++;
      } else if (target.color !== color) {
        moves.push({ from: { row: pos.row, col: pos.col }, to: { row: tRow, col: tCol } });
        break;
      } else {
        break;
      }
    }
  }

  return moves;
}