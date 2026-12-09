// bloom-deps:
import { Piece, Square, Color, Move } from '../types';

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function squaresEqual(a: Square, b: Square): boolean {
  return a.row === b.row && a.col === b.col;
}

export function getPawnMoves(
  board: (Piece | null)[][],
  from: Square,
  color: Color,
  enPassantTarget: Square | null
): Move[] {
  const moves: Move[] = [];

  try {
    const { row, col } = from;

    if (!isInBounds(row, col)) {
      return moves;
    }

    const direction = color === Color.White ? 1 : -1;
    const startingRank = color === Color.White ? 1 : 6;
    const promotionRank = color === Color.White ? 7 : 0;

    // Single push forward
    const singlePushRow = row + direction;
    const singlePushCol = col;

    if (isInBounds(singlePushRow, singlePushCol)) {
      const targetSquare = board[singlePushRow][singlePushCol];

      if (targetSquare === null) {
        const isPromotion = singlePushRow === promotionRank;
        moves.push({
          from: { row, col },
          to: { row: singlePushRow, col: singlePushCol },
          isPromotion: isPromotion ? true : undefined,
        });

        // Double push from starting rank
        if (row === startingRank) {
          const doublePushRow = row + direction * 2;
          const doublePushCol = col;

          if (isInBounds(doublePushRow, doublePushCol)) {
            const doublePushTarget = board[doublePushRow][doublePushCol];

            if (doublePushTarget === null) {
              moves.push({
                from: { row, col },
                to: { row: doublePushRow, col: doublePushCol },
              });
            }
          }
        }
      }
    }

    // Diagonal captures
    const captureOffsets = [-1, 1];

    for (const colOffset of captureOffsets) {
      try {
        const captureRow = row + direction;
        const captureCol = col + colOffset;

        if (!isInBounds(captureRow, captureCol)) {
          continue;
        }

        const captureTarget = board[captureRow][captureCol];

        // Normal diagonal capture
        if (captureTarget !== null && captureTarget.color !== color) {
          const isPromotion = captureRow === promotionRank;
          moves.push({
            from: { row, col },
            to: { row: captureRow, col: captureCol },
            isPromotion: isPromotion ? true : undefined,
          });
        }

        // En passant capture
        if (enPassantTarget !== null) {
          try {
            const landingSquare: Square = { row: captureRow, col: captureCol };

            if (squaresEqual(landingSquare, enPassantTarget)) {
              moves.push({
                from: { row, col },
                to: { row: captureRow, col: captureCol },
                isEnPassant: true,
              });
            }
          } catch (enPassantError) {
            console.error('Error processing en passant capture:', enPassantError);
          }
        }
      } catch (captureError) {
        console.error('Error processing diagonal capture at offset:', colOffset, captureError);
      }
    }
  } catch (error) {
    console.error('Error generating pawn moves:', error);
    return [];
  }

  return moves;
}