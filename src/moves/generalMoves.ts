// bloom-deps:
import { Board, Position, Color, Move, PALACE_COL_MIN, PALACE_COL_MAX, RED_PALACE_ROW_MIN, RED_PALACE_ROW_MAX, BLACK_PALACE_ROW_MIN, BLACK_PALACE_ROW_MAX } from '../types';

export function getGeneralMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  if (piece === null) {
    return [];
  }

  if (piece.type !== 'general') {
    return [];
  }

  if (piece.color !== color) {
    return [];
  }

  const palaceRowMin = color === 'red' ? RED_PALACE_ROW_MIN : BLACK_PALACE_ROW_MIN;
  const palaceRowMax = color === 'red' ? RED_PALACE_ROW_MAX : BLACK_PALACE_ROW_MAX;

  const offsets: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  const moves: Move[] = [];

  for (const [dr, dc] of offsets) {
    const tR = row + dr;
    const tC = col + dc;

    if (tR < palaceRowMin || tR > palaceRowMax || tC < PALACE_COL_MIN || tC > PALACE_COL_MAX) {
      continue;
    }

    const target = board[tR][tC];

    if (target === null || target.color !== color) {
      moves.push({
        from: { row, col },
        to: { row: tR, col: tC },
      });
    }
  }

  return moves;
}