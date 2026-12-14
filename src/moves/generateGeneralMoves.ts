// bloom-deps:
import { Board, Position, Move, Color } from '../types';
import { isInPalace } from '../board/boundaryChecks';
import { getCell } from '../board/cellUtils';

export function generateGeneralMoves(board: Board, pos: Position): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = getCell(board, pos);
  if (piece === null) {
    return [];
  }

  const offsets = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];

  const moves: Move[] = [];

  for (const offset of offsets) {
    const to: Position = { row: pos.row + offset.row, col: pos.col + offset.col };

    if (!isInPalace(to, piece.color)) {
      continue;
    }

    const targetCell = getCell(board, to);

    if (targetCell === null) {
      moves.push({ from: pos, to, captured: null });
    } else if (targetCell.color !== piece.color) {
      moves.push({ from: pos, to, captured: targetCell });
    }
    // friendly piece: skip
  }

  return moves;
}