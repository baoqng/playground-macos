// bloom-deps:
import { Piece, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';
import { getPieceAt } from '../utils/getPieceAt';

export function getPawnMoves(
  board: (Piece | null)[][],
  pos: Position,
  color: Color,
  enPassantTarget: Position | null
): Move[] {
  const moves: Move[] = [];
  const dir = color === Color.White ? 1 : -1;
  const startRow = color === Color.White ? 1 : 6;
  const promotionRow = color === Color.White ? 7 : 0;
  const enemyColor = color === Color.White ? Color.Black : Color.White;

  // Single forward move
  const singlePush: Position = { row: pos.row + dir, col: pos.col };
  if (isInBounds(singlePush) && getPieceAt(board, singlePush) === null) {
    const isPromotion = singlePush.row === promotionRow;
    moves.push({
      from: { ...pos },
      to: { ...singlePush },
      isPromotion: isPromotion || undefined
    });

    // Double forward move (only if single push is clear)
    if (pos.row === startRow) {
      const doublePush: Position = { row: pos.row + dir * 2, col: pos.col };
      if (isInBounds(doublePush) && getPieceAt(board, doublePush) === null) {
        moves.push({
          from: { ...pos },
          to: { ...doublePush }
        });
      }
    }
  }

  // Diagonal captures
  const captureCols = [pos.col - 1, pos.col + 1];
  for (const captureCol of captureCols) {
    const capturePos: Position = { row: pos.row + dir, col: captureCol };
    if (isInBounds(capturePos)) {
      const targetPiece = getPieceAt(board, capturePos);
      if (targetPiece !== null && targetPiece.color === enemyColor) {
        const isPromotion = capturePos.row === promotionRow;
        moves.push({
          from: { ...pos },
          to: { ...capturePos },
          isPromotion: isPromotion || undefined
        });
      }
    }
  }

  // En passant
  if (enPassantTarget !== null) {
    const epRow = pos.row + dir;
    const epColLeft = pos.col - 1;
    const epColRight = pos.col + 1;

    if (
      enPassantTarget.row === epRow &&
      (enPassantTarget.col === epColLeft || enPassantTarget.col === epColRight)
    ) {
      moves.push({
        from: { ...pos },
        to: { ...enPassantTarget },
        isEnPassant: true
      });
    }
  }

  return moves;
}