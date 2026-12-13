// bloom-deps:
import type { Piece, Position, Move } from '../types';
import { isInBounds } from '../boardUtils';
import { isHorseBlocked } from '../validation/isHorseBlocked';

export function generateHorseMoves(board: (Piece | null)[][], pos: Position): Move[] {
  try {
    const piece = board[pos.row][pos.col];
    if (piece === null || piece === undefined) {
      return [];
    }

    const horseColor = piece.color;

    const offsets: Array<{ rowOffset: number; colOffset: number }> = [
      { rowOffset: -2, colOffset: -1 },
      { rowOffset: -2, colOffset: +1 },
      { rowOffset: +2, colOffset: -1 },
      { rowOffset: +2, colOffset: +1 },
      { rowOffset: -1, colOffset: -2 },
      { rowOffset: -1, colOffset: +2 },
      { rowOffset: +1, colOffset: -2 },
      { rowOffset: +1, colOffset: +2 },
    ];

    const moves: Move[] = [];

    for (const { rowOffset, colOffset } of offsets) {
      try {
        const target: Position = {
          row: pos.row + rowOffset,
          col: pos.col + colOffset,
        };

        if (!isInBounds(target)) {
          continue;
        }

        let blocked: boolean;
        try {
          blocked = isHorseBlocked(board, pos, target);
        } catch (blockErr) {
          console.error('Error checking isHorseBlocked:', blockErr);
          continue;
        }

        if (blocked) {
          continue;
        }

        const targetCell = board[target.row][target.col];

        if (targetCell !== null && targetCell !== undefined) {
          if (targetCell.color === horseColor) {
            continue;
          }
        }

        moves.push({ from: pos, to: target });
      } catch (offsetErr) {
        console.error('Error processing horse move offset:', offsetErr);
        continue;
      }
    }

    return moves;
  } catch (err) {
    console.error('Error in generateHorseMoves:', err);
    return [];
  }
}