// bloom-deps:
import { BoardState, Square, Move, PieceType } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getRookMoves(board: BoardState, square: Square): Move[] {
  const { row, col } = square;

  if (!isInBounds(row, col)) {
    throw new Error(`Square (${row}, ${col}) is out of bounds`);
  }

  const piece = board.board[row][col];

  if (piece === null || piece === undefined) {
    throw new Error(`No piece found at square (${row}, ${col})`);
  }

  if (piece.type !== PieceType.Rook) {
    throw new Error(`Piece at (${row}, ${col}) is not a Rook, found: ${piece.type}`);
  }

  const moves: Move[] = [];
  const rookColor = piece.color;

  const directions: Array<{ dRow: number; dCol: number }> = [
    { dRow: -1, dCol: 0 }, // up
    { dRow: 1, dCol: 0 },  // down
    { dRow: 0, dCol: -1 }, // left
    { dRow: 0, dCol: 1 },  // right
  ];

  for (const { dRow, dCol } of directions) {
    let currentRow = row + dRow;
    let currentCol = col + dCol;

    while (isInBounds(currentRow, currentCol)) {
      const targetPiece = board.board[currentRow][currentCol];

      if (targetPiece !== null && targetPiece !== undefined) {
        // Square is occupied
        if (targetPiece.color !== rookColor) {
          // Enemy piece — can capture, include this square, then stop
          moves.push({
            from: { row, col },
            to: { row: currentRow, col: currentCol },
            capture: true,
          });
        }
        // Friendly piece — cannot move here, stop sliding
        break;
      } else {
        // Empty square — can move here, continue sliding
        moves.push({
          from: { row, col },
          to: { row: currentRow, col: currentCol },
        });
      }

      currentRow += dRow;
      currentCol += dCol;
    }
  }

  return moves;
}