// bloom-deps:
import { Board, Position, Color, Move, PALACE_COL_MIN, PALACE_COL_MAX, RED_PALACE_ROW_MIN, RED_PALACE_ROW_MAX, BLACK_PALACE_ROW_MIN, BLACK_PALACE_ROW_MAX } from '../types';

export function getAdvisorMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];
  if (piece === null || piece === undefined) {
    return [];
  }

  if (piece.type !== 'advisor' || piece.color !== color) {
    return [];
  }

  const deltas = [
    [-1, -1],
    [-1, +1],
    [+1, -1],
    [+1, +1],
  ];

  const palaceRowMin = color === 'red' ? RED_PALACE_ROW_MIN : BLACK_PALACE_ROW_MIN;
  const palaceRowMax = color === 'red' ? RED_PALACE_ROW_MAX : BLACK_PALACE_ROW_MAX;

  const moves: Move[] = [];

  for (const [dR, dC] of deltas) {
    const tR = row + dR;
    const tC = col + dC;

    if (tR < palaceRowMin || tR > palaceRowMax) continue;
    if (tC < PALACE_COL_MIN || tC > PALACE_COL_MAX) continue;

    const target = board[tR][tC];
    if (target === null || target === undefined || target.color !== color) {
      moves.push({
        from: { row, col },
        to: { row: tR, col: tC },
      });
    }
  }

  return moves;
}