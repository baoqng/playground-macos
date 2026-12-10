// bloom-deps:
import { Piece, Position, Color, Move } from '../types';

export function getPawnMoves(
  board: (Piece | null)[][],
  pos: Position,
  color: Color,
  enPassantTarget: Position | null
): Move[] {
  const moves: Move[] = [];
  const { row, col } = pos;
  const direction = color === 'white' ? 1 : -1;
  const startingRow = color === 'white' ? 1 : 6;
  const promotionRow = color === 'white' ? 7 : 0;

  // Single push
  const singlePushRow = row + direction;
  if (singlePushRow >= 0 && singlePushRow <= 7) {
    if (board[singlePushRow][col] === null) {
      const isPromotion = singlePushRow === promotionRow;
      moves.push({
        from: { row, col },
        to: { row: singlePushRow, col },
        ...(isPromotion ? { isPromotion: true } : {})
      });

      // Double push
      if (row === startingRow) {
        const doublePushRow = row + direction * 2;
        if (doublePushRow >= 0 && doublePushRow <= 7) {
          if (board[doublePushRow][col] === null) {
            moves.push({
              from: { row, col },
              to: { row: doublePushRow, col }
            });
          }
        }
      }
    }
  }

  // Diagonal captures and en passant
  const captureRow = row + direction;
  if (captureRow >= 0 && captureRow <= 7) {
    for (const captureColOffset of [-1, 1]) {
      const captureCol = col + captureColOffset;
      if (captureCol < 0 || captureCol > 7) continue;

      const targetPiece = board[captureRow][captureCol];

      // Normal diagonal capture
      if (targetPiece !== null && targetPiece.color !== color) {
        const isPromotion = captureRow === promotionRow;
        moves.push({
          from: { row, col },
          to: { row: captureRow, col: captureCol },
          ...(isPromotion ? { isPromotion: true } : {})
        });
      }
      // En passant capture
      else if (
        enPassantTarget !== null &&
        enPassantTarget.row === captureRow &&
        enPassantTarget.col === captureCol
      ) {
        const isPromotion = captureRow === promotionRow;
        moves.push({
          from: { row, col },
          to: { row: captureRow, col: captureCol },
          isEnPassant: true,
          ...(isPromotion ? { isPromotion: true } : {})
        });
      }
    }
  }

  return moves;
}