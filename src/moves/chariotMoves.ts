// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position, color: Color): Move[] {
  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'chariot' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  const rays: Array<{ dRow: number; dCol: number; limit: number }> = [
    { dRow: -1, dCol: 0, limit: pos.row },
    { dRow: 1, dCol: 0, limit: 9 - pos.row },
    { dRow: 0, dCol: -1, limit: pos.col },
    { dRow: 0, dCol: 1, limit: 8 - pos.col },
  ];

  for (const { dRow, dCol, limit } of rays) {
    for (let n = 1; n <= limit; n++) {
      const tR = pos.row + dRow * n;
      const tC = pos.col + dCol * n;
      const cell = board[tR][tC];

      if (cell === null) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: tR, col: tC },
          captured: undefined,
        });
      } else if (cell.color !== color) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: tR, col: tC },
          captured: cell,
        });
        break;
      } else {
        break;
      }
    }
  }

  return moves;
}