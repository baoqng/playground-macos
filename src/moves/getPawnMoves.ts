// bloom-deps:
import { Board, Position, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getPawnMoves(board: Board, pos: Position): Move[] {
  if (!isInBounds(pos)) {
    throw new Error(`Position out of bounds: row=${pos.row}, col=${pos.col}`);
  }

  const piece = board[pos.row][pos.col];
  if (piece === null || piece.type !== 'pawn') {
    throw new Error(`No pawn at position: row=${pos.row}, col=${pos.col}`);
  }

  const moves: Move[] = [];
  const { row, col } = pos;
  const color = piece.color;
  const direction = color === 'white' ? 1 : -1;
  const startRow = color === 'white' ? 1 : 6;
  const promotionRow = color === 'white' ? 7 : 0;
  const opponentColor = color === 'white' ? 'black' : 'white';

  // Single push
  const singlePushRow = row + direction;
  const singlePushPos: Position = { row: singlePushRow, col };
  if (isInBounds(singlePushPos) && board[singlePushRow][col] === null) {
    const isPromotion = singlePushRow === promotionRow;
    moves.push({
      from: { row, col },
      to: { row: singlePushRow, col },
      isPromotion: isPromotion || undefined,
    });

    // Double push (only if single push square is empty)
    if (row === startRow) {
      const doublePushRow = row + direction * 2;
      const doublePushPos: Position = { row: doublePushRow, col };
      if (isInBounds(doublePushPos) && board[doublePushRow][col] === null) {
        moves.push({
          from: { row, col },
          to: { row: doublePushRow, col },
        });
      }
    }
  }

  // Diagonal captures
  const captureRow = row + direction;
  const captureCols = [col - 1, col + 1];

  for (const captureCol of captureCols) {
    const capturePos: Position = { row: captureRow, col: captureCol };
    if (!isInBounds(capturePos)) continue;

    const targetPiece = board[captureRow][captureCol];
    if (targetPiece !== null && targetPiece.color === opponentColor) {
      const isPromotion = captureRow === promotionRow;
      moves.push({
        from: { row, col },
        to: { row: captureRow, col: captureCol },
        isPromotion: isPromotion || undefined,
        capturedPiecePos: { row: captureRow, col: captureCol },
      });
    }
  }

  return moves;
}