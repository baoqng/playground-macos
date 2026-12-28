// bloom-deps:
import { Board, Position, Color, Move } from '../types';

const PALACE_BOUNDS = {
  red: { rowMin: 7, rowMax: 9, colMin: 3, colMax: 5 },
  black: { rowMin: 0, rowMax: 2, colMin: 3, colMax: 5 },
};

const DIAGONAL_OFFSETS = [
  { dr: -1, dc: -1 },
  { dr: -1, dc: 1 },
  { dr: 1, dc: -1 },
  { dr: 1, dc: 1 },
];

export function getAdvisorMoves(board: Board, pos: Position, color: Color): Move[] {
  // Validate inputs per postcondition: return [] if invalid
  if (
    !board ||
    pos == null ||
    pos.row < 0 || pos.row > 9 ||
    pos.col < 0 || pos.col > 8
  ) {
    return [];
  }

  if (!Array.isArray(board) || board.length < 10) {
    return [];
  }

  const row = board[pos.row];
  if (!Array.isArray(row) || row.length < 9) {
    return [];
  }

  const piece = board[pos.row][pos.col];
  if (
    piece == null ||
    piece.type !== 'advisor' ||
    piece.color !== color
  ) {
    return [];
  }

  const palace = PALACE_BOUNDS[color];
  const moves: Move[] = [];

  for (const { dr, dc } of DIAGONAL_OFFSETS) {
    const toRow = pos.row + dr;
    const toCol = pos.col + dc;

    // Must be within palace bounds
    if (
      toRow < palace.rowMin || toRow > palace.rowMax ||
      toCol < palace.colMin || toCol > palace.colMax
    ) {
      continue;
    }

    // Destination must be null or occupied by opponent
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