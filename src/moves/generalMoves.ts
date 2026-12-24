// bloom-deps:
import { Board, Position, Color, Move } from '../types';

const RED_PALACE = { minRow: 7, maxRow: 9, minCol: 3, maxCol: 5 };
const BLACK_PALACE = { minRow: 0, maxRow: 2, minCol: 3, maxCol: 5 };

export function getGeneralMoves(board: Board, pos: Position | null, color: Color): Move[] {
  if (pos === null) return [];

  const piece = board[pos.row][pos.col];
  if (piece === null) return [];
  if (piece.type !== 'general') return [];
  if (piece.color !== color) return [];

  const palace = color === 'red' ? RED_PALACE : BLACK_PALACE;

  const directions = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];

  const moves: Move[] = [];

  for (const dir of directions) {
    const toRow = pos.row + dir.row;
    const toCol = pos.col + dir.col;

    // Check in bounds
    if (toRow < 0 || toRow > 9 || toCol < 0 || toCol > 8) continue;

    // Check within palace
    if (toRow < palace.minRow || toRow > palace.maxRow) continue;
    if (toCol < palace.minCol || toCol > palace.maxCol) continue;

    // Check destination not occupied by same color
    const target = board[toRow][toCol];
    if (target !== null && target.color === color) continue;

    moves.push({
      from: pos,
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}