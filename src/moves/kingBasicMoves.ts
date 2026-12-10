// bloom-deps:
import { Board, Square, Move } from '../types';

function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

export function getKingBasicMoves(board: Board, from: Square): Move[] {
  try {
    const piece = board[from.row][from.col];

    if (piece === null || piece === undefined) {
      return [];
    }

    if (piece.type !== 'king') {
      return [];
    }

    const kingColor = piece.color;
    const moves: Move[] = [];

    const offsets = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1],           [0, 1],
      [1, -1],  [1, 0],  [1, 1],
    ];

    for (const [dR, dC] of offsets) {
      try {
        const tR = from.row + dR;
        const tC = from.col + dC;

        if (!inBounds(tR, tC)) {
          continue;
        }

        const targetPiece = board[tR][tC];

        if (targetPiece !== null && targetPiece !== undefined && targetPiece.color === kingColor) {
          continue;
        }

        const move: Move = {
          from: { row: from.row, col: from.col },
          to: { row: tR, col: tC },
          isEnPassant: false,
          isCastling: false,
          isPromotion: false,
          capturedPiece: targetPiece !== undefined ? targetPiece : null,
        };

        moves.push(move);
      } catch (offsetError) {
        // Skip this offset if an unexpected error occurs
        continue;
      }
    }

    return moves;
  } catch (error) {
    throw new Error(`getKingBasicMoves failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}