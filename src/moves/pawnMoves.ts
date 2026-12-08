// bloom-deps:
import { BoardState, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getPawnMoves(board: BoardState, pos: Position, color: Color): Move[] {
  const moves: Move[] = [];
  const { row, col } = pos;
  const direction = color === Color.White ? 1 : -1;
  const startRow = color === Color.White ? 1 : 6;
  const opponentColor = color === Color.White ? Color.Black : Color.White;

  // Single step forward
  const singleStepPos: Position = { row: row + direction, col };
  if (isInBounds(singleStepPos) && board[singleStepPos.row][singleStepPos.col] === null) {
    moves.push({
      from: { row, col },
      to: { row: singleStepPos.row, col: singleStepPos.col },
      isEnPassant: false,
      isCastling: false,
      isPromotion: false,
    });

    // Double step forward (only from starting row)
    if (row === startRow) {
      const doubleStepPos: Position = { row: row + 2 * direction, col };
      if (isInBounds(doubleStepPos) && board[doubleStepPos.row][doubleStepPos.col] === null) {
        moves.push({
          from: { row, col },
          to: { row: doubleStepPos.row, col: doubleStepPos.col },
          isEnPassant: false,
          isCastling: false,
          isPromotion: false,
        });
      }
    }
  }

  // Diagonal captures
  const captureColOffsets = [-1, 1];
  for (const colOffset of captureColOffsets) {
    const capturePos: Position = { row: row + direction, col: col + colOffset };
    if (isInBounds(capturePos)) {
      const targetPiece = board[capturePos.row][capturePos.col];
      if (targetPiece !== null && targetPiece.color === opponentColor) {
        moves.push({
          from: { row, col },
          to: { row: capturePos.row, col: capturePos.col },
          isEnPassant: false,
          isCastling: false,
          isPromotion: false,
          capturedPiecePos: { row: capturePos.row, col: capturePos.col },
        });
      }
    }
  }

  return moves;
}