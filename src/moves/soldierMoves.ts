// bloom-deps:
import { Board, Position, Move } from '../types';

export function getSoldierMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'soldier') {
    return [];
  }

  const { row, col } = pos;
  const color = piece.color;
  const candidates: Position[] = [];

  if (color === 'red') {
    const crossedRiver = row <= 4;
    if (crossedRiver) {
      // Forward + sideways
      candidates.push({ row: row - 1, col });
      candidates.push({ row, col: col - 1 });
      candidates.push({ row, col: col + 1 });
    } else {
      // Forward only
      candidates.push({ row: row - 1, col });
    }
  } else {
    // black
    const crossedRiver = row >= 5;
    if (crossedRiver) {
      // Forward + sideways
      candidates.push({ row: row + 1, col });
      candidates.push({ row, col: col - 1 });
      candidates.push({ row, col: col + 1 });
    } else {
      // Forward only
      candidates.push({ row: row + 1, col });
    }
  }

  const moves: Move[] = [];
  for (const to of candidates) {
    if (to.row < 0 || to.row > 9 || to.col < 0 || to.col > 8) {
      continue;
    }
    const target = board[to.row][to.col];
    if (target === null || target.color !== color) {
      moves.push({ from: { row: pos.row, col: pos.col }, to });
    }
  }

  return moves;
}