// bloom-deps:
import { Board, Position, Move } from '../types';

export function getSoldierMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  // Validate position bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // Validate piece exists and is a soldier
  if (!piece || piece.type !== 'soldier') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  const isValid = (tRow: number, tCol: number): boolean => {
    if (tRow < 0 || tRow > 9 || tCol < 0 || tCol > 8) {
      return false;
    }
    const target = board[tRow][tCol];
    if (target === null) {
      return true;
    }
    return target.color !== color;
  };

  const addMove = (tRow: number, tCol: number): void => {
    if (isValid(tRow, tCol)) {
      moves.push({ from: { row, col }, to: { row: tRow, col: tCol } });
    }
  };

  if (color === 'red') {
    // Red moves forward = row decreases
    if (row >= 5) {
      // Before crossing river: only forward
      addMove(row - 1, col);
    } else {
      // After crossing river: forward, left, right
      addMove(row - 1, col);
      addMove(row, col - 1);
      addMove(row, col + 1);
    }
  } else {
    // Black moves forward = row increases
    if (row <= 4) {
      // Before crossing river: only forward
      addMove(row + 1, col);
    } else {
      // After crossing river: forward, left, right
      addMove(row + 1, col);
      addMove(row, col - 1);
      addMove(row, col + 1);
    }
  }

  return moves;
}