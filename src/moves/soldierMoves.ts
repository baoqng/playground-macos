// bloom-deps:
import { Board, Position, Move } from '../types';

export function getSoldierMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (!piece || piece.type !== 'soldier') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  const addMoveIfValid = (tR: number, tC: number) => {
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) return;
    const target = board[tR][tC];
    if (target && target.color === color) return;
    moves.push({
      from: { row: pos.row, col: pos.col },
      to: { row: tR, col: tC },
      captured: target ?? null,
    });
  };

  if (color === 'red') {
    const crossedRiver = pos.row <= 4;
    if (crossedRiver) {
      addMoveIfValid(pos.row - 1, pos.col);
      addMoveIfValid(pos.row, pos.col - 1);
      addMoveIfValid(pos.row, pos.col + 1);
    } else {
      addMoveIfValid(pos.row - 1, pos.col);
    }
  } else {
    const crossedRiver = pos.row >= 5;
    if (crossedRiver) {
      addMoveIfValid(pos.row + 1, pos.col);
      addMoveIfValid(pos.row, pos.col - 1);
      addMoveIfValid(pos.row, pos.col + 1);
    } else {
      addMoveIfValid(pos.row + 1, pos.col);
    }
  }

  return moves;
}