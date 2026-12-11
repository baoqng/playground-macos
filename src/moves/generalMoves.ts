// bloom-deps:
import { Board, Position, Color, Move, PALACE_COL_MIN, PALACE_COL_MAX, RED_PALACE_ROW_MIN, RED_PALACE_ROW_MAX, BLACK_PALACE_ROW_MIN, BLACK_PALACE_ROW_MAX, ROWS, COLS } from '../types';

export function getGeneralMoves(board: Board, pos: Position, color: Color): Move[] {
  try {
    if (board == null) {
      return [];
    }

    const { row, col } = pos;

    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) {
      return [];
    }

    const palaceRowMin = color === 'red' ? RED_PALACE_ROW_MIN : BLACK_PALACE_ROW_MIN;
    const palaceRowMax = color === 'red' ? RED_PALACE_ROW_MAX : BLACK_PALACE_ROW_MAX;

    const directions: Array<{ dr: number; dc: number }> = [
      { dr: -1, dc: 0 },
      { dr: 1, dc: 0 },
      { dr: 0, dc: -1 },
      { dr: 0, dc: 1 },
    ];

    const moves: Move[] = [];

    for (const { dr, dc } of directions) {
      try {
        const newRow = row + dr;
        const newCol = col + dc;

        if (newRow < palaceRowMin || newRow > palaceRowMax) {
          continue;
        }
        if (newCol < PALACE_COL_MIN || newCol > PALACE_COL_MAX) {
          continue;
        }

        const destinationRow = board[newRow];
        if (destinationRow == null) {
          continue;
        }

        const destinationPiece = destinationRow[newCol];

        if (destinationPiece != null && destinationPiece.color === color) {
          continue;
        }

        const move: Move = {
          from: { row, col },
          to: { row: newRow, col: newCol },
          captured: destinationPiece ?? undefined,
        };

        moves.push(move);
      } catch (directionError) {
        console.error('Error processing direction for general move:', directionError);
      }
    }

    return moves;
  } catch (error) {
    console.error('Error in getGeneralMoves:', error);
    return [];
  }
}