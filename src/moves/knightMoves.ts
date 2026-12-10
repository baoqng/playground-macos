// bloom-deps:
import { Board, Square, Move } from '../types';

function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

export function getKnightMoves(board: Board, from: Square): Move[] {
  try {
    const piece = board[from.row][from.col];

    if (piece === null || piece === undefined) {
      return [];
    }

    if (piece.type !== 'knight') {
      return [];
    }

    const knightColor = piece.color;

    const offsets: [number, number][] = [
      [-2, -1],
      [-2, +1],
      [-1, -2],
      [-1, +2],
      [+1, -2],
      [+1, +2],
      [+2, -1],
      [+2, +1],
    ];

    const moves: Move[] = [];

    for (const [dR, dC] of offsets) {
      try {
        const tR = from.row + dR;
        const tC = from.col + dC;

        if (!inBounds(tR, tC)) {
          continue;
        }

        const targetPiece = board[tR][tC];

        if (targetPiece !== null && targetPiece !== undefined && targetPiece.color === knightColor) {
          continue;
        }

        const capturedPiece = (targetPiece !== null && targetPiece !== undefined && targetPiece.color !== knightColor)
          ? targetPiece
          : null;

        moves.push({
          from: { row: from.row, col: from.col },
          to: { row: tR, col: tC },
          isEnPassant: false,
          isCastling: false,
          isPromotion: false,
          capturedPiece,
        });
      } catch (offsetError) {
        console.error(`Error processing knight move offset [${dR}, ${dC}] from [${from.row}, ${from.col}]:`, offsetError);
      }
    }

    return moves;
  } catch (error) {
    console.error(`Error in getKnightMoves for square [${from.row}, ${from.col}]:`, error);
    return [];
  }
}