// bloom-deps:
import { Board, Square, Move } from '../types';

function inBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

export function getSlidingMoves(
  board: Board,
  from: Square,
  directions: [number, number][]
): Move[] {
  try {
    const piece = board[from.row][from.col];
    if (piece === null) {
      return [];
    }

    const moves: Move[] = [];

    for (const [dR, dC] of directions) {
      for (let n = 1; n <= 7; n++) {
        const tR = from.row + n * dR;
        const tC = from.col + n * dC;

        if (!inBounds(tR, tC)) {
          break;
        }

        const target = board[tR][tC];

        if (target !== null) {
          if (target.color !== piece.color) {
            moves.push({
              from: { row: from.row, col: from.col },
              to: { row: tR, col: tC },
              isEnPassant: false,
              isCastling: false,
              isPromotion: false,
              capturedPiece: target,
            });
          }
          break;
        } else {
          moves.push({
            from: { row: from.row, col: from.col },
            to: { row: tR, col: tC },
            isEnPassant: false,
            isCastling: false,
            isPromotion: false,
            capturedPiece: null,
          });
        }
      }
    }

    return moves;
  } catch (error) {
    throw new Error(
      `getSlidingMoves failed for square (${from.row}, ${from.col}): ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}