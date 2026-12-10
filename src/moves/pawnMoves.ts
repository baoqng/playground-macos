// bloom-deps:
import { Board, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getPawnMoves(
  board: Board,
  pos: { row: number; col: number },
  color: Color,
  enPassantTarget: { row: number; col: number } | null
): Move[] {
  const moves: Move[] = [];
  const { row, col } = pos;

  const direction = color === 'white' ? 1 : -1;
  const startRow = color === 'white' ? 1 : 6;
  const promotionRow = color === 'white' ? 7 : 0;

  // Single push
  const singlePushRow = row + direction;
  if (isInBounds(singlePushRow, col)) {
    const targetSquare = board[singlePushRow][col];
    if (targetSquare === null) {
      const isPromotion = singlePushRow === promotionRow;
      moves.push({
        from: { row, col },
        to: { row: singlePushRow, col },
        ...(isPromotion ? { isPromotion: true } : {}),
      });

      // Double push
      if (row === startRow) {
        const doublePushRow = row + 2 * direction;
        if (isInBounds(doublePushRow, col)) {
          const doubleTargetSquare = board[doublePushRow][col];
          if (doubleTargetSquare === null) {
            moves.push({
              from: { row, col },
              to: { row: doublePushRow, col },
            });
          }
        }
      }
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    if (isInBounds(singlePushRow, captureCol)) {
      const captureSquare = board[singlePushRow][captureCol];
      if (captureSquare !== null && captureSquare.color !== color) {
        const isPromotion = singlePushRow === promotionRow;
        moves.push({
          from: { row, col },
          to: { row: singlePushRow, col: captureCol },
          ...(isPromotion ? { isPromotion: true } : {}),
        });
      }
    }
  }

  // En passant
  if (enPassantTarget !== null) {
    for (const captureCol of captureCols) {
      if (
        enPassantTarget.row === singlePushRow &&
        enPassantTarget.col === captureCol &&
        isInBounds(singlePushRow, captureCol)
      ) {
        moves.push({
          from: { row, col },
          to: { row: enPassantTarget.row, col: enPassantTarget.col },
          isEnPassant: true,
        });
      }
    }
  }

  return moves;
}