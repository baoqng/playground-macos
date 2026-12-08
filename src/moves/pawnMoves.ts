// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getPawnMoves(
  board: Board,
  position: Position,
  color: Color,
  enPassantTarget?: Position | null
): Move[] {
  const moves: Move[] = [];
  const { row, col } = position;

  const direction = color === 'white' ? 1 : -1;
  const startingRank = color === 'white' ? 1 : 6;
  const promotionRank = color === 'white' ? 7 : 0;
  const enPassantRank = color === 'white' ? 4 : 3;

  // Single step forward
  const oneStepRow = row + direction;
  if (isInBounds(oneStepRow, col) && board[oneStepRow][col] === null) {
    const isPromotion = oneStepRow === promotionRank;
    moves.push({
      from: { row, col },
      to: { row: oneStepRow, col },
      ...(isPromotion ? { isPromotion: true } : {})
    });

    // Double step forward from starting rank
    if (row === startingRank) {
      const twoStepRow = row + direction * 2;
      if (isInBounds(twoStepRow, col) && board[twoStepRow][col] === null) {
        moves.push({
          from: { row, col },
          to: { row: twoStepRow, col }
        });
      }
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    if (isInBounds(oneStepRow, captureCol)) {
      const targetPiece = board[oneStepRow][captureCol];
      if (targetPiece !== null && targetPiece.color !== color) {
        const isPromotion = oneStepRow === promotionRank;
        moves.push({
          from: { row, col },
          to: { row: oneStepRow, col: captureCol },
          capturedPiecePos: { row: oneStepRow, col: captureCol },
          ...(isPromotion ? { isPromotion: true } : {})
        });
      }
    }
  }

  // En passant capture
  if (enPassantTarget != null && row === enPassantRank) {
    const epCol = enPassantTarget.col;
    if ((epCol === col - 1 || epCol === col + 1) && enPassantTarget.row === oneStepRow) {
      moves.push({
        from: { row, col },
        to: { row: enPassantTarget.row, col: epCol },
        isEnPassant: true,
        capturedPiecePos: { row: row, col: epCol }
      });
    }
  }

  return moves;
}