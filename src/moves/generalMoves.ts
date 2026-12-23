// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getGeneralMoves(board: Board, pos: Position, color: Color): Move[] {
  if (pos == null) return [];

  const piece = board[pos.row][pos.col];
  if (piece === null) return [];
  if (piece.type !== 'general') return [];
  if (piece.color !== color) return [];

  const palaceBounds = color === 'red'
    ? { rowMin: 7, rowMax: 9, colMin: 3, colMax: 5 }
    : { rowMin: 0, rowMax: 2, colMin: 3, colMax: 5 };

  const deltas: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const moves: Move[] = [];

  for (const [dR, dC] of deltas) {
    const newRow = pos.row + dR;
    const newCol = pos.col + dC;

    if (
      newRow < palaceBounds.rowMin ||
      newRow > palaceBounds.rowMax ||
      newCol < palaceBounds.colMin ||
      newCol > palaceBounds.colMax
    ) {
      continue;
    }

    const target = board[newRow][newCol];
    if (target !== null && target.color === color) {
      continue;
    }

    moves.push({
      from: { row: pos.row, col: pos.col },
      to: { row: newRow, col: newCol },
    });
  }

  return moves;
}