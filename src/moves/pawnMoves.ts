// bloom-deps:
import { BoardState, Color, Move, Position } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getPawnMoves(board: BoardState, position: Position, color: Color): Move[] {
  const moves: Move[] = [];

  if (!position) return moves;

  const { row, col } = position;

  if (row === null || row === undefined || col === null || col === undefined) {
    return moves;
  }

  const direction = color === 'white' ? 1 : -1;
  const startingRow = color === 'white' ? 1 : 6;
  const promotionRow = color === 'white' ? 7 : 0;

  // Single push
  const singlePushRow = row + direction;
  if (isInBounds(singlePushRow, col)) {
    const targetSquare = board[singlePushRow] ? board[singlePushRow][col] : undefined;
    if (targetSquare === null || targetSquare === undefined) {
      const isPromotion = singlePushRow === promotionRow;
      if (isPromotion) {
        moves.push({
          from: { row, col },
          to: { row: singlePushRow, col },
          isPromotion: true,
          promotionType: 'queen',
        });
      } else {
        moves.push({
          from: { row, col },
          to: { row: singlePushRow, col },
        });
      }

      // Double push from starting row
      if (row === startingRow) {
        const doublePushRow = row + 2 * direction;
        if (isInBounds(doublePushRow, col)) {
          const doubleTargetSquare = board[doublePushRow] ? board[doublePushRow][col] : undefined;
          if (doubleTargetSquare === null || doubleTargetSquare === undefined) {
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
      const captureRow = singlePushRow;
      const captureSquare = board[captureRow] ? board[captureRow][captureCol] : undefined;
      if (captureSquare !== null && captureSquare !== undefined) {
        if (captureSquare.color !== color) {
          const isPromotion = captureRow === promotionRow;
          if (isPromotion) {
            moves.push({
              from: { row, col },
              to: { row: captureRow, col: captureCol },
              isPromotion: true,
              promotionType: 'queen',
            });
          } else {
            moves.push({
              from: { row, col },
              to: { row: captureRow, col: captureCol },
            });
          }
        }
      }
    }
  }

  return moves;
}