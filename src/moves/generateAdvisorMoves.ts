// bloom-deps:
import { Board, Position, Move, PieceType, Color } from '../types';
import { isInPalace } from '../board/boundaryChecks';
import { getCell } from '../board/cellUtils';

export function generateAdvisorMoves(board: Board, pos: Position): Move[] {
  const piece = getCell(board, pos);

  if (!piece || piece.type !== PieceType.ADVISOR) {
    return [];
  }

  const moves: Move[] = [];
  const color = piece.color;

  const offsets = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 1 },
  ];

  for (const { dr, dc } of offsets) {
    const targetPos: Position = { row: pos.row + dr, col: pos.col + dc };

    if (!isInPalace(targetPos, color)) {
      continue;
    }

    const targetCell = getCell(board, targetPos);

    if (targetCell === null) {
      moves.push({ from: pos, to: targetPos, captured: null });
    } else if (targetCell.color !== color) {
      moves.push({ from: pos, to: targetPos, captured: targetCell });
    }
    // friendly piece: skip
  }

  return moves;
}