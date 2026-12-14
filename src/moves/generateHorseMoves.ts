// bloom-deps:
import { Board, Position, Move } from '../types';
import { isInBounds, getCell } from '../board/cellUtils';

export function generateHorseMoves(board: Board, pos: Position): Move[] {
  if (!isInBounds(pos)) {
    return [];
  }

  const piece = getCell(board, pos);
  if (piece === null) {
    return [];
  }

  const R = pos.row;
  const C = pos.col;

  const candidates: Array<{ blockRow: number; blockCol: number; targetRow: number; targetCol: number }> = [
    { blockRow: R - 1, blockCol: C,     targetRow: R - 2, targetCol: C - 1 },
    { blockRow: R - 1, blockCol: C,     targetRow: R - 2, targetCol: C + 1 },
    { blockRow: R + 1, blockCol: C,     targetRow: R + 2, targetCol: C - 1 },
    { blockRow: R + 1, blockCol: C,     targetRow: R + 2, targetCol: C + 1 },
    { blockRow: R,     blockCol: C - 1, targetRow: R - 1, targetCol: C - 2 },
    { blockRow: R,     blockCol: C + 1, targetRow: R - 1, targetCol: C + 2 },
    { blockRow: R,     blockCol: C - 1, targetRow: R + 1, targetCol: C - 2 },
    { blockRow: R,     blockCol: C + 1, targetRow: R + 1, targetCol: C + 2 },
  ];

  const moves: Move[] = [];

  for (const candidate of candidates) {
    const blockPos: Position = { row: candidate.blockRow, col: candidate.blockCol };
    const targetPos: Position = { row: candidate.targetRow, col: candidate.targetCol };

    if (!isInBounds(blockPos)) {
      continue;
    }

    const blockCell = getCell(board, blockPos);
    if (blockCell !== null) {
      continue;
    }

    if (!isInBounds(targetPos)) {
      continue;
    }

    const targetCell = getCell(board, targetPos);

    if (targetCell === null) {
      moves.push({
        from: { row: R, col: C },
        to: { row: candidate.targetRow, col: candidate.targetCol },
        captured: null,
      });
    } else if (targetCell.color !== piece.color) {
      moves.push({
        from: { row: R, col: C },
        to: { row: candidate.targetRow, col: candidate.targetCol },
        captured: targetCell,
      });
    }
  }

  return moves;
}