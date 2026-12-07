// bloom-deps:
import { BoardState, Square, Move, Color, PieceType } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getPawnMoves(board: BoardState, square: Square): Move[] {
  const moves: Move[] = [];
  const { row, col } = square;
  const piece = board.board[row][col];

  if (!piece || piece.type !== PieceType.Pawn) {
    return moves;
  }

  const color = piece.color;
  const isWhite = color === Color.White;

  // White moves up the board (decreasing row index), black moves down (increasing row index)
  const direction = isWhite ? -1 : 1;
  const startingRank = isWhite ? 6 : 1;
  const promotionRank = isWhite ? 0 : 7;

  // Single push
  const singlePushRow = row + direction;
  if (isInBounds(singlePushRow, col) && board.board[singlePushRow][col] === null) {
    if (singlePushRow === promotionRank) {
      moves.push({
        from: { row, col },
        to: { row: singlePushRow, col },
        promotion: PieceType.Queen,
      });
    } else {
      moves.push({
        from: { row, col },
        to: { row: singlePushRow, col },
      });
    }

    // Double push (only if single push square is empty and on starting rank)
    if (row === startingRank) {
      const doublePushRow = row + direction * 2;
      if (isInBounds(doublePushRow, col) && board.board[doublePushRow][col] === null) {
        moves.push({
          from: { row, col },
          to: { row: doublePushRow, col },
        });
      }
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    const captureRow = row + direction;
    if (isInBounds(captureRow, captureCol)) {
      const targetPiece = board.board[captureRow][captureCol];
      if (targetPiece !== null && targetPiece.color !== color) {
        if (captureRow === promotionRank) {
          moves.push({
            from: { row, col },
            to: { row: captureRow, col: captureCol },
            capture: true,
            promotion: PieceType.Queen,
          });
        } else {
          moves.push({
            from: { row, col },
            to: { row: captureRow, col: captureCol },
            capture: true,
          });
        }
      }

      // En passant
      const enPassantTarget = board.enPassantTarget;
      if (
        enPassantTarget !== null &&
        enPassantTarget.row === captureRow &&
        enPassantTarget.col === captureCol
      ) {
        moves.push({
          from: { row, col },
          to: { row: captureRow, col: captureCol },
          capture: true,
          enPassant: true,
        });
      }
    }
  }

  return moves;
}