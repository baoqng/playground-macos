// bloom-deps:
import { Board, Position, Move } from '../types';

export function getSoldierMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (!piece || piece.type !== 'soldier') {
    return [];
  }

  const moves: Move[] = [];
  const { row, col } = pos;
  const color = piece.color;

  const isValidTarget = (tR: number, tC: number): boolean => {
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) return false;
    const target = board[tR][tC];
    return target === null || target.color !== color;
  };

  const addMove = (tR: number, tC: number): void => {
    if (isValidTarget(tR, tC)) {
      moves.push({
        from: { row, col },
        to: { row: tR, col: tC },
      });
    }
  };

  if (color === 'red') {
    const crossedRiver = row <= 4;
    if (!crossedRiver) {
      // Before crossing river: only forward (row - 1)
      addMove(row - 1, col);
    } else {
      // After crossing river: forward and sideways
      addMove(row - 1, col);
      addMove(row, col - 1);
      addMove(row, col + 1);
    }
  } else {
    // black
    const crossedRiver = row >= 5;
    if (!crossedRiver) {
      // Before crossing river: only forward (row + 1)
      addMove(row + 1, col);
    } else {
      // After crossing river: forward and sideways
      addMove(row + 1, col);
      addMove(row, col - 1);
      addMove(row, col + 1);
    }
  }

  return moves;
}