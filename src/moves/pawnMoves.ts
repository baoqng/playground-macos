// bloom-deps:
import { Piece, Position, Color, Move, PieceType } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getPawnMoves(
  board: (Piece | null)[][],
  position: Position,
  color: Color,
  enPassantTarget: Position | null
): Move[] {
  if (board.length !== 8 || board.some(row => row.length !== 8)) {
    throw new Error('Board dimensions must be 8×8');
  }

  if (
    enPassantTarget !== null &&
    (!isInBounds(enPassantTarget.row, enPassantTarget.col))
  ) {
    throw new Error('enPassantTarget row or column is out of bounds [0, 7]');
  }

  const moves: Move[] = [];
  const { row, col } = position;
  const direction = color === Color.White ? 1 : -1;
  const startingRow = color === Color.White ? 1 : 6;
  const promotionRow = color === Color.White ? 7 : 0;

  const buildMove = (toRow: number, toCol: number, extras: Partial<Move> = {}): Move => {
    const isPromo = toRow === promotionRow;
    return {
      from: { row, col },
      to: { row: toRow, col: toCol },
      ...(isPromo ? { isPromotion: true, promotionPiece: PieceType.Queen } : {}),
      ...extras,
    };
  };

  // Single push
  const singlePushRow = row + direction;
  if (isInBounds(singlePushRow, col) && board[singlePushRow][col] === null) {
    moves.push(buildMove(singlePushRow, col));

    // Double push
    const doublePushRow = row + 2 * direction;
    if (
      row === startingRow &&
      isInBounds(doublePushRow, col) &&
      board[doublePushRow][col] === null
    ) {
      moves.push(buildMove(doublePushRow, col));
    }
  }

  // Diagonal captures
  for (const colOffset of [-1, 1]) {
    const captureCol = col + colOffset;
    const captureRow = row + direction;

    if (isInBounds(captureRow, captureCol)) {
      const target = board[captureRow][captureCol];
      if (target !== null && target.color !== color) {
        moves.push(buildMove(captureRow, captureCol));
      }

      // En passant
      if (
        enPassantTarget !== null &&
        enPassantTarget.row === captureRow &&
        enPassantTarget.col === captureCol
      ) {
        const epMove = buildMove(captureRow, captureCol, { isEnPassant: true });
        moves.push(epMove);
      }
    }
  }

  return moves;
}