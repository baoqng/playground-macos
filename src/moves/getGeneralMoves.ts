// bloom-deps:
import { Board, Position, Move, PALACE_COL_MIN, PALACE_COL_MAX, RED_PALACE_ROW_MIN, RED_PALACE_ROW_MAX, BLACK_PALACE_ROW_MIN, BLACK_PALACE_ROW_MAX, BOARD_ROWS, BOARD_COLS } from '../types';

export function getGeneralMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  if (row < 0 || row >= BOARD_ROWS || col < 0 || col >= BOARD_COLS) {
    return [];
  }

  const piece = board[row][col];
  if (piece === null || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;

  const palaceRowMin = color === 'red' ? RED_PALACE_ROW_MIN : BLACK_PALACE_ROW_MIN;
  const palaceRowMax = color === 'red' ? RED_PALACE_ROW_MAX : BLACK_PALACE_ROW_MAX;

  const offsets: Array<[number, number]> = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  const moves: Move[] = [];

  for (const [dr, dc] of offsets) {
    const toRow = row + dr;
    const toCol = col + dc;

    if (toRow < palaceRowMin || toRow > palaceRowMax) continue;
    if (toCol < PALACE_COL_MIN || toCol > PALACE_COL_MAX) continue;

    const target = board[toRow][toCol];
    if (target !== null && target.color === color) continue;

    moves.push({
      from: { row, col },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}