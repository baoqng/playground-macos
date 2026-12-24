// bloom-deps:
import { Board, Position, Move } from '../types';

export function getGeneralMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (!piece || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;

  const palaceBounds = color === 'red'
    ? { minRow: 7, maxRow: 9, minCol: 3, maxCol: 5 }
    : { minRow: 0, maxRow: 2, minCol: 3, maxCol: 5 };

  const directions: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  const moves: Move[] = [];

  for (const [dr, dc] of directions) {
    const tRow = pos.row + dr;
    const tCol = pos.col + dc;

    if (
      tRow < palaceBounds.minRow ||
      tRow > palaceBounds.maxRow ||
      tCol < palaceBounds.minCol ||
      tCol > palaceBounds.maxCol
    ) {
      continue;
    }

    const target = board[tRow][tCol];

    if (target === null || target.color !== color) {
      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: tRow, col: tCol },
      });
    }
  }

  return moves;
}