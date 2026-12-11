// bloom-deps:
import { Board, Position, Color, Move, PALACE_COL_MIN, PALACE_COL_MAX, RED_PALACE_ROW_MIN, RED_PALACE_ROW_MAX, BLACK_PALACE_ROW_MIN, BLACK_PALACE_ROW_MAX, ROWS, COLS } from '../types';

export function getAdvisorMoves(board: Board, pos: Position, color: Color): Move[] {
  try {
    if (board == null) {
      return [];
    }

    const { row, col } = pos;

    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) {
      return [];
    }

    const diagonals = [
      { dr: -1, dc: -1 },
      { dr: -1, dc: 1 },
      { dr: 1, dc: -1 },
      { dr: 1, dc: 1 },
    ];

    const moves: Move[] = [];

    for (const { dr, dc } of diagonals) {
      try {
        const toRow = row + dr;
        const toCol = col + dc;

        // Check palace bounds
        if (color === 'red') {
          if (toRow < RED_PALACE_ROW_MIN || toRow > RED_PALACE_ROW_MAX) {
            continue;
          }
        } else {
          if (toRow < BLACK_PALACE_ROW_MIN || toRow > BLACK_PALACE_ROW_MAX) {
            continue;
          }
        }

        if (toCol < PALACE_COL_MIN || toCol > PALACE_COL_MAX) {
          continue;
        }

        // Check board bounds (should be covered by palace check, but be safe)
        if (toRow < 0 || toRow >= ROWS || toCol < 0 || toCol >= COLS) {
          continue;
        }

        let destPiece = null;
        try {
          destPiece = board[toRow][toCol];
        } catch (err) {
          continue;
        }

        // Cannot capture own piece
        if (destPiece !== null && destPiece !== undefined && destPiece.color === color) {
          continue;
        }

        const move: Move = {
          from: { row, col },
          to: { row: toRow, col: toCol },
          captured: destPiece !== null && destPiece !== undefined ? destPiece : undefined,
        };

        moves.push(move);
      } catch (innerErr) {
        // Skip this diagonal on error
        continue;
      }
    }

    return moves;
  } catch (err) {
    return [];
  }
}