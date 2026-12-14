// bloom-deps:
import { Board, Position, Move, PieceType, Color } from '../types';
import { isInBounds, getCell } from '../board/cellUtils';
import { isOnOwnSide } from '../board/boundaryChecks';

export function generateElephantMoves(board: Board, pos: Position): Move[] {
  if (!isInBounds(pos)) {
    return [];
  }

  const piece = getCell(board, pos);
  if (!piece || piece.type !== PieceType.ELEPHANT) {
    return [];
  }

  const elephantColor = piece.color;
  const { row, col } = pos;

  const directions = [
    { dRow: -2, dCol: -2, blockRow: row - 1, blockCol: col - 1 },
    { dRow: -2, dCol: +2, blockRow: row - 1, blockCol: col + 1 },
    { dRow: +2, dCol: -2, blockRow: row + 1, blockCol: col - 1 },
    { dRow: +2, dCol: +2, blockRow: row + 1, blockCol: col + 1 },
  ];

  const moves: Move[] = [];

  for (const { dRow, dCol, blockRow, blockCol } of directions) {
    const blockPos: Position = { row: blockRow, col: blockCol };
    if (!isInBounds(blockPos)) {
      continue;
    }
    const blockCell = getCell(board, blockPos);
    if (blockCell !== null) {
      continue;
    }

    const targetRow = row + dRow;
    const targetCol = col + dCol;
    const targetPos: Position = { row: targetRow, col: targetCol };

    if (!isInBounds(targetPos)) {
      continue;
    }

    if (!isOnOwnSide(targetPos, elephantColor)) {
      continue;
    }

    const targetCell = getCell(board, targetPos);

    if (targetCell === null) {
      moves.push({
        from: { row, col },
        to: targetPos,
        captured: null,
      });
    } else if (targetCell.color !== elephantColor) {
      moves.push({
        from: { row, col },
        to: targetPos,
        captured: targetCell,
      });
    }
  }

  moves.sort((a, b) => {
    if (a.to.row !== b.to.row) {
      return a.to.row - b.to.row;
    }
    return a.to.col - b.to.col;
  });

  return moves;
}