// bloom-deps:
import { Board, Position, Move } from '../types';

export function getAdvisorMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null) {
    return [];
  }

  const color = piece.color;

  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const offsets: [number, number][] = [
    [-1, -1],
    [-1, +1],
    [+1, -1],
    [+1, +1],
  ];

  const moves: Move[] = [];

  for (const [dR, dC] of offsets) {
    const targetRow = pos.row + dR;
    const targetCol = pos.col + dC;

    if (
      targetRow < palaceRowMin ||
      targetRow > palaceRowMax ||
      targetCol < palaceColMin ||
      targetCol > palaceColMax
    ) {
      continue;
    }

    const targetCell = board[targetRow][targetCol];

    if (targetCell === null || targetCell.color !== color) {
      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: targetRow, col: targetCol },
      });
    }
  }

  return moves;
}