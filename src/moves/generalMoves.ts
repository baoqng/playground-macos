// bloom-deps:
import { Board, Position, Color, Move, RED_PALACE, BLACK_PALACE } from '../types';

export function getGeneralMoves(board: Board, pos: Position, color: Color): Move[] {
  if (pos == null) return [];

  const row = pos.row;
  const col = pos.col;

  if (
    !board ||
    row == null ||
    col == null ||
    row < 0 ||
    col < 0 ||
    row >= board.length ||
    !board[row] ||
    col >= board[row].length
  ) {
    return [];
  }

  const piece = board[row][col];
  if (!piece || piece.type !== 'general' || piece.color !== color) {
    return [];
  }

  const palace = color === 'red' ? RED_PALACE : BLACK_PALACE;

  const directions: Array<[number, number]> = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  const moves: Move[] = [];

  for (const [dr, dc] of directions) {
    const newRow = row + dr;
    const newCol = col + dc;

    if (
      newRow < palace.rowMin ||
      newRow > palace.rowMax ||
      newCol < palace.colMin ||
      newCol > palace.colMax
    ) {
      continue;
    }

    if (newRow < 0 || newRow >= board.length || !board[newRow] || newCol < 0 || newCol >= board[newRow].length) {
      continue;
    }

    const target = board[newRow][newCol];
    if (target === null || target.color !== color) {
      moves.push({ from: { row, col }, to: { row: newRow, col: newCol } });
    }
  }

  return moves;
}