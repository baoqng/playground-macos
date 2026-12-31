// bloom-deps:
import { Board, Position, Move, ROWS, COLS } from '../types';

export function getSoldierMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'soldier') {
    return [];
  }

  const { row, col } = pos;
  const color = piece.color;
  const moves: Move[] = [];

  const isOnBoard = (r: number, c: number): boolean =>
    r >= 0 && r < ROWS && c >= 0 && c < COLS;

  const canMoveTo = (r: number, c: number): boolean => {
    if (!isOnBoard(r, c)) return false;
    const target = board[r][c];
    return target === null || target.color !== color;
  };

  const addMove = (r: number, c: number): void => {
    if (canMoveTo(r, c)) {
      moves.push({ from: { row, col }, to: { row: r, col: c } });
    }
  };

  if (color === 'red') {
    if (row >= 5 && row <= 9) {
      // Before crossing the river: only forward (decreasing row)
      addMove(row - 1, col);
    } else {
      // After crossing the river: forward, left, right
      addMove(row - 1, col);
      addMove(row, col - 1);
      addMove(row, col + 1);
    }
  } else {
    // black
    if (row >= 0 && row <= 4) {
      // Before crossing the river: only forward (increasing row)
      addMove(row + 1, col);
    } else {
      // After crossing the river: forward, left, right
      addMove(row + 1, col);
      addMove(row, col - 1);
      addMove(row, col + 1);
    }
  }

  return moves;
}