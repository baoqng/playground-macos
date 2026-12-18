// bloom-deps:
import { Board, Position, Move } from '../types';

export function getAdvisorMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (!piece || piece.type !== 'advisor') {
    return [];
  }

  const color = piece.color;

  const palaceRowMin = color === 'red' ? 0 : 7;
  const palaceRowMax = color === 'red' ? 2 : 9;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const offsets: [number, number][] = [
    [-1, -1],
    [-1, +1],
    [+1, -1],
    [+1, +1],
  ];

  const moves: Move[] = [];

  for (const [dr, dc] of offsets) {
    const targetRow = pos.row + dr;
    const targetCol = pos.col + dc;

    if (
      targetRow < palaceRowMin ||
      targetRow > palaceRowMax ||
      targetCol < palaceColMin ||
      targetCol > palaceColMax
    ) {
      continue;
    }

    const targetPiece = board[targetRow][targetCol];

    if (targetPiece === null || targetPiece.color !== color) {
      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: targetRow, col: targetCol },
      });
    }
  }

  return moves;
}