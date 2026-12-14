// bloom-deps:
import { Board, Position, Move, Color, PieceType } from '../types';
import { isInBounds, getCell } from '../board/cellUtils';

export function generateSoldierMoves(board: Board, pos: Position): Move[] {
  if (!isInBounds(pos)) {
    return [];
  }

  const piece = getCell(board, pos);
  if (piece === null || piece.type !== PieceType.SOLDIER) {
    return [];
  }

  const moves: Move[] = [];
  const color = piece.color;

  const candidateTargets: Position[] = [];

  if (color === Color.RED) {
    // Forward for RED is up (row - 1)
    candidateTargets.push({ row: pos.row - 1, col: pos.col });

    // Has crossed river if row <= 4
    if (pos.row <= 4) {
      candidateTargets.push({ row: pos.row, col: pos.col - 1 });
      candidateTargets.push({ row: pos.row, col: pos.col + 1 });
    }
  } else {
    // Forward for BLACK is down (row + 1)
    candidateTargets.push({ row: pos.row + 1, col: pos.col });

    // Has crossed river if row >= 5
    if (pos.row >= 5) {
      candidateTargets.push({ row: pos.row, col: pos.col - 1 });
      candidateTargets.push({ row: pos.row, col: pos.col + 1 });
    }
  }

  for (const target of candidateTargets) {
    if (!isInBounds(target)) {
      continue;
    }

    const targetCell = getCell(board, target);

    if (targetCell === null) {
      moves.push({
        from: pos,
        to: target,
        captured: null,
      });
    } else if (targetCell.color !== color) {
      moves.push({
        from: pos,
        to: target,
        captured: targetCell,
      });
    }
    // Friendly piece: skip
  }

  return moves;
}