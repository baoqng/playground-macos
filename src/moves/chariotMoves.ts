import { Board, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getChariotMoves(board: Board, pos: Position, color: Color): Move[] {
  const moves: Move[] = [];

  if (pos == null) {
    return moves;
  }

  const directions = [
    { dRow: -1, dCol: 0 },
    { dRow: 1, dCol: 0 },
    { dRow: 0, dCol: -1 },
    { dRow: 0, dCol: 1 },
  ];

  for (const { dRow, dCol } of directions) {
    let n = 1;
    while (true) {
      const toPos: Position = { row: pos.row + dRow * n, col: pos.col + dCol * n };

      if (!isInBounds(toPos)) {
        break;
      }

      const occupant = board[toPos.row][toPos.col];

      if (occupant === null) {
        moves.push({ from: { row: pos.row, col: pos.col }, to: { row: toPos.row, col: toPos.col } });
        n++;
      } else {
        if (occupant.color !== color) {
          moves.push({ from: { row: pos.row, col: pos.col }, to: { row: toPos.row, col: toPos.col } });
        }
        break;
      }
    }
  }

  return moves;
}