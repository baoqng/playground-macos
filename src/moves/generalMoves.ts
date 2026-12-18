// bloom-deps:
import { Board, Position, Move } from '../types';

export function getGeneralMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];
  if (piece === null) {
    return [];
  }

  const color = piece.color;

  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const offsets: [number, number][] = [
    [-1, 0],
    [+1, 0],
    [0, -1],
    [0, +1],
  ];

  const moves: Move[] = [];

  for (const [dR, dC] of offsets) {
    const toRow = row + dR;
    const toCol = col + dC;

    if (toRow < palaceRowMin || toRow > palaceRowMax) {
      continue;
    }
    if (toCol < palaceColMin || toCol > palaceColMax) {
      continue;
    }

    const target = board[toRow][toCol];
    if (target === null || target.color !== color) {
      moves.push({
        from: pos,
        to: { row: toRow, col: toCol },
      });
    }
  }

  return moves;
}