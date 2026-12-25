// bloom-deps:
import { Board, Position, Move } from '../types';

const RED_PALACE = { rowMin: 7, rowMax: 9, colMin: 3, colMax: 5 };
const BLACK_PALACE = { rowMin: 0, rowMax: 2, colMin: 3, colMax: 5 };

const ORTHOGONAL_OFFSETS: [number, number][] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export function getGeneralMoves(board: Board, pos: Position): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;
  const palace = color === 'red' ? RED_PALACE : BLACK_PALACE;
  const moves: Move[] = [];

  for (const [dRow, dCol] of ORTHOGONAL_OFFSETS) {
    const targetRow = pos.row + dRow;
    const targetCol = pos.col + dCol;

    if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
      continue;
    }

    if (
      targetRow < palace.rowMin ||
      targetRow > palace.rowMax ||
      targetCol < palace.colMin ||
      targetCol > palace.colMax
    ) {
      continue;
    }

    const targetCell = board[targetRow][targetCol];

    if (targetCell === null || targetCell.color !== color) {
      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: targetRow, col: targetCol },
      });
    }
  }

  return moves;
}