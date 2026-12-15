// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getAdvisorMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Check pos out of bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Check piece at pos
  const piece = board[row][col];
  if (piece === null) {
    return [];
  }
  if (piece.type !== 'advisor') {
    return [];
  }
  if (piece.color !== color) {
    return [];
  }

  const offsets: [number, number][] = [
    [-1, -1],
    [-1, +1],
    [+1, -1],
    [+1, +1],
  ];

  const palaceCols = [3, 4, 5];
  const palaceRows = color === 'red' ? [7, 8, 9] : [0, 1, 2];

  const moves: Move[] = [];

  for (const [dr, dc] of offsets) {
    const targetRow = row + dr;
    const targetCol = col + dc;

    // Check palace bounds
    if (!palaceRows.includes(targetRow) || !palaceCols.includes(targetCol)) {
      continue;
    }

    // Check target cell
    const targetPiece = board[targetRow][targetCol];
    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    moves.push({
      from: pos,
      to: { row: targetRow, col: targetCol },
    });
  }

  return moves;
}