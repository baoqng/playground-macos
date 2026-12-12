// bloom-deps:
import { BoardState, Position, Move } from '../types';
import { isInPalace } from '../validation/isInPalace';

const CARDINAL_OFFSETS: Array<{ dRow: number; dCol: number }> = [
  { dRow: 1, dCol: 0 },
  { dRow: -1, dCol: 0 },
  { dRow: 0, dCol: 1 },
  { dRow: 0, dCol: -1 },
];

export function generateGeneralMoves(board: BoardState, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece === undefined || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  for (const { dRow, dCol } of CARDINAL_OFFSETS) {
    const targetRow = pos.row + dRow;
    const targetCol = pos.col + dCol;
    const targetPos: Position = { row: targetRow, col: targetCol };

    if (!isInPalace(targetPos, color)) {
      continue;
    }

    const targetCell = board[targetRow][targetCol];

    if (targetCell === null || targetCell === undefined) {
      moves.push({
        from: pos,
        to: targetPos,
        captured: undefined,
      });
    } else if (targetCell.color !== color) {
      moves.push({
        from: pos,
        to: targetPos,
        captured: targetCell,
      });
    }
    // same color piece: skip
  }

  return moves;
}