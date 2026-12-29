// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // If pos is out of bounds, return []
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // 8 candidates: each is [targetRowOffset, targetColOffset, legRowOffset, legColOffset]
  const candidates: [number, number, number, number][] = [
    [-2, -1, -1, 0],
    [-2, +1, -1, 0],
    [+2, -1, +1, 0],
    [+2, +1, +1, 0],
    [-1, -2, 0, -1],
    [+1, -2, 0, -1],
    [-1, +2, 0, +1],
    [+1, +2, 0, +1],
  ];

  const moves: Move[] = [];

  for (const [dTargetRow, dTargetCol, dLegRow, dLegCol] of candidates) {
    const targetRow = row + dTargetRow;
    const targetCol = col + dTargetCol;
    const legRow = row + dLegRow;
    const legCol = col + dLegCol;

    // Check target is within bounds
    if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
      continue;
    }

    // Check leg cell is not blocked
    const legCell = board[legRow][legCol];
    if (legCell !== null) {
      continue;
    }

    // Check target cell is null or contains an enemy piece
    const targetCell = board[targetRow][targetCol];
    if (targetCell !== null && targetCell.color === color) {
      continue;
    }

    moves.push({
      from: { row, col },
      to: { row: targetRow, col: targetCol },
    });
  }

  return moves;
}