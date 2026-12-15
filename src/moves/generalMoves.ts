// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getGeneralMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  if (piece === null || piece.type !== 'general' || piece.color !== color) {
    return [];
  }

  const palaceRows = color === 'red' ? [7, 8, 9] : [0, 1, 2];
  const palaceCols = [3, 4, 5];

  const directions = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc } of directions) {
    const targetRow = row + dr;
    const targetCol = col + dc;

    if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
      continue;
    }

    if (!palaceRows.includes(targetRow) || !palaceCols.includes(targetCol)) {
      continue;
    }

    const targetCell = board[targetRow][targetCol];

    if (targetCell === null || targetCell.color !== color) {
      moves.push({
        from: pos,
        to: { row: targetRow, col: targetCol },
      });
    }
  }

  return moves;
}