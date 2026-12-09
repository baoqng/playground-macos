// bloom-deps:
import { Piece, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';
import { getPieceAt } from '../utils/getPieceAt';

export function getRookMoves(board: (Piece | null)[][], pos: Position, color: Color): Move[] {
  const moves: Move[] = [];

  const directions: { rowDelta: number; colDelta: number }[] = [
    { rowDelta: -1, colDelta: 0 }, // up
    { rowDelta: 1, colDelta: 0 },  // down
    { rowDelta: 0, colDelta: -1 }, // left
    { rowDelta: 0, colDelta: 1 },  // right
  ];

  for (const { rowDelta, colDelta } of directions) {
    let currentRow = pos.row + rowDelta;
    let currentCol = pos.col + colDelta;

    while (true) {
      const target: Position = { row: currentRow, col: currentCol };

      if (!isInBounds(target)) {
        break;
      }

      const piece = getPieceAt(board, target);

      if (piece !== null) {
        if (piece.color !== color) {
          // Enemy piece: include as capture, then stop
          moves.push({
            from: { row: pos.row, col: pos.col },
            to: { row: currentRow, col: currentCol },
          });
        }
        // Friendly piece: stop without including
        break;
      }

      // Empty square: include and continue
      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: currentRow, col: currentCol },
      });

      currentRow += rowDelta;
      currentCol += colDelta;
    }
  }

  return moves;
}