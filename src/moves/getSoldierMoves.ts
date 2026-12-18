// bloom-deps:
import { Board, Position, Move, BOARD_ROWS, BOARD_COLS, RED_RIVER_MAX, BLACK_RIVER_MIN } from '../types';

export function getSoldierMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  // Validate position bounds
  if (row < 0 || row >= BOARD_ROWS || col < 0 || col >= BOARD_COLS) {
    return [];
  }

  const piece = board[row][col];

  // Validate piece exists and is a soldier
  if (!piece || piece.type !== 'soldier') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  const isInBounds = (r: number, c: number): boolean =>
    r >= 0 && r < BOARD_ROWS && c >= 0 && c < BOARD_COLS;

  const canMoveTo = (r: number, c: number): boolean => {
    if (!isInBounds(r, c)) return false;
    const target = board[r][c];
    return target === null || target.color !== color;
  };

  const addMove = (toRow: number, toCol: number): void => {
    if (canMoveTo(toRow, toCol)) {
      moves.push({ from: { row, col }, to: { row: toRow, col: toCol } });
    }
  };

  if (color === 'red') {
    // Red moves forward (row+1 toward row 9)
    // Before crossing the river: row <= RED_RIVER_MAX (row <= 4)
    if (row <= RED_RIVER_MAX) {
      // Only forward
      addMove(row + 1, col);
    } else {
      // After crossing the river: row >= 5
      // Forward, left, right
      addMove(row + 1, col);
      addMove(row, col - 1);
      addMove(row, col + 1);
    }
  } else {
    // Black moves forward (row-1 toward row 0)
    // Before crossing the river: row >= BLACK_RIVER_MIN (row >= 5)
    if (row >= BLACK_RIVER_MIN) {
      // Only forward
      addMove(row - 1, col);
    } else {
      // After crossing the river: row <= 4
      // Forward, left, right
      addMove(row - 1, col);
      addMove(row, col - 1);
      addMove(row, col + 1);
    }
  }

  return moves;
}