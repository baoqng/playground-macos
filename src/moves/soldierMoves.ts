// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getSoldierMoves(board: Board, pos: Position, color: Color): Move[] {
  if (pos == null) return [];

  const piece = board[pos.row][pos.col];
  if (piece == null) return [];
  if (piece.type !== 'soldier') return [];
  if (piece.color !== color) return [];

  const moves: Move[] = [];

  const isValidTarget = (toPos: Position): boolean => {
    if (!isInBounds(toPos)) return false;
    const target = board[toPos.row][toPos.col];
    if (target === null) return true;
    return target.color !== color;
  };

  if (color === 'red') {
    // Red soldier moves upward (row decreases)
    // Before river: row >= 5, can only move forward (row - 1)
    // After river: row <= 4, can move forward and sideways
    const forward: Position = { row: pos.row - 1, col: pos.col };
    if (isValidTarget(forward)) {
      moves.push({ from: pos, to: forward });
    }

    if (pos.row <= 4) {
      // After crossing river, can also move sideways
      const left: Position = { row: pos.row, col: pos.col - 1 };
      const right: Position = { row: pos.row, col: pos.col + 1 };
      if (isValidTarget(left)) {
        moves.push({ from: pos, to: left });
      }
      if (isValidTarget(right)) {
        moves.push({ from: pos, to: right });
      }
    }
  } else {
    // Black soldier moves downward (row increases)
    // Before river: row <= 4, can only move forward (row + 1)
    // After river: row >= 5, can move forward and sideways
    const forward: Position = { row: pos.row + 1, col: pos.col };
    if (isValidTarget(forward)) {
      moves.push({ from: pos, to: forward });
    }

    if (pos.row >= 5) {
      // After crossing river, can also move sideways
      const left: Position = { row: pos.row, col: pos.col - 1 };
      const right: Position = { row: pos.row, col: pos.col + 1 };
      if (isValidTarget(left)) {
        moves.push({ from: pos, to: left });
      }
      if (isValidTarget(right)) {
        moves.push({ from: pos, to: right });
      }
    }
  }

  return moves;
}