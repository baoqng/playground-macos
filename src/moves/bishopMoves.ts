// bloom-deps:
import { BoardState, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getBishopMoves(board: BoardState, pos: Position, color: Color): Move[] {
  const moves: Move[] = [];
  const directions = [
    { rowDelta: 1, colDelta: 1 },
    { rowDelta: 1, colDelta: -1 },
    { rowDelta: -1, colDelta: 1 },
    { rowDelta: -1, colDelta: -1 },
  ];

  for (const { rowDelta, colDelta } of directions) {
    let currentRow = pos.row + rowDelta;
    let currentCol = pos.col + colDelta;

    while (isInBounds({ row: currentRow, col: currentCol })) {
      const targetSquare = board[currentRow][currentCol];

      if (targetSquare === null) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: currentRow, col: currentCol },
          isEnPassant: false,
          isCastling: false,
          isPromotion: false,
        });
      } else if (targetSquare.color !== color) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: currentRow, col: currentCol },
          isEnPassant: false,
          isCastling: false,
          isPromotion: false,
          capturedPiecePos: { row: currentRow, col: currentCol },
        });
        break;
      } else {
        break;
      }

      currentRow += rowDelta;
      currentCol += colDelta;
    }
  }

  return moves;
}