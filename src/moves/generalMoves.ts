// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getGeneralMoves(board: Board, pos: Position, color: Color): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const palaceBounds = color === 'red'
    ? { rowMin: 7, rowMax: 9, colMin: 3, colMax: 5 }
    : { rowMin: 0, rowMax: 2, colMin: 3, colMax: 5 };

  const directions: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  const moves: Move[] = [];

  for (const [dr, dc] of directions) {
    const toRow = pos.row + dr;
    const toCol = pos.col + dc;

    if (
      toRow < palaceBounds.rowMin ||
      toRow > palaceBounds.rowMax ||
      toCol < palaceBounds.colMin ||
      toCol > palaceBounds.colMax
    ) {
      continue;
    }

    const target = board[toRow][toCol];

    if (target !== null && target.color === color) {
      continue;
    }

    moves.push({
      from: { row: pos.row, col: pos.col },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}