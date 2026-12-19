// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getSoldierMoves(board: Board, pos: Position, color: Color): Move[] {
  // Validate position bounds
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  // Validate that the cell contains a soldier of the specified color
  const piece = board[pos.row][pos.col];
  if (piece === null || piece.type !== 'soldier' || piece.color !== color) {
    return [];
  }

  const candidates: Position[] = [];

  if (color === 'red') {
    // Red moves upward (decreasing row)
    // Not crossed river: pos.row >= 5
    // Crossed river: pos.row <= 4
    const forwardRow = pos.row - 1;
    candidates.push({ row: forwardRow, col: pos.col });

    if (pos.row <= 4) {
      // Crossed river: can also move sideways
      candidates.push({ row: pos.row, col: pos.col - 1 });
      candidates.push({ row: pos.row, col: pos.col + 1 });
    }
  } else {
    // Black moves downward (increasing row)
    // Not crossed river: pos.row <= 4
    // Crossed river: pos.row >= 5
    const forwardRow = pos.row + 1;
    candidates.push({ row: forwardRow, col: pos.col });

    if (pos.row >= 5) {
      // Crossed river: can also move sideways
      candidates.push({ row: pos.row, col: pos.col - 1 });
      candidates.push({ row: pos.row, col: pos.col + 1 });
    }
  }

  const moves: Move[] = [];

  for (const target of candidates) {
    // Check bounds
    if (target.row < 0 || target.row > 9 || target.col < 0 || target.col > 8) {
      continue;
    }

    // Check target cell: must be null or opponent piece
    const targetCell = board[target.row][target.col];
    if (targetCell !== null && targetCell.color === color) {
      continue;
    }

    moves.push({
      from: { row: pos.row, col: pos.col },
      to: { row: target.row, col: target.col },
    });
  }

  return moves;
}