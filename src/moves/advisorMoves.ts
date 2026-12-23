// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getAdvisorMoves(board: Board, pos: Position, color: Color): Move[] {
  if (pos == null) return [];

  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'advisor' || piece.color !== color) return [];

  const palaceBounds = color === 'red'
    ? { rowMin: 7, rowMax: 9, colMin: 3, colMax: 5 }
    : { rowMin: 0, rowMax: 2, colMin: 3, colMax: 5 };

  const diagonalOffsets = [
    { dRow: -1, dCol: -1 },
    { dRow: -1, dCol: 1 },
    { dRow: 1, dCol: -1 },
    { dRow: 1, dCol: 1 },
  ];

  const moves: Move[] = [];

  for (const { dRow, dCol } of diagonalOffsets) {
    const toRow = pos.row + dRow;
    const toCol = pos.col + dCol;

    if (toRow < 0 || toRow > 9 || toCol < 0 || toCol > 8) continue;

    if (
      toRow < palaceBounds.rowMin ||
      toRow > palaceBounds.rowMax ||
      toCol < palaceBounds.colMin ||
      toCol > palaceBounds.colMax
    ) continue;

    const target = board[toRow][toCol];
    if (target && target.color === color) continue;

    moves.push({
      from: { row: pos.row, col: pos.col },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}