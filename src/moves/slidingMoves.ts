// bloom-deps:
import { BoardState, Square, Move, Color } from '../types';

export function getSlidingMoves(
  board: BoardState,
  pos: Square,
  color: Color,
  directions: [number, number][]
): Move[] {
  // Input validation
  if (!board || !Array.isArray(board)) {
    throw new Error('board must be a valid BoardState array');
  }

  const numRows = board.length;
  if (numRows === 0) {
    throw new Error('board must not be empty');
  }

  const numCols = board[0].length;
  for (let r = 0; r < numRows; r++) {
    if (!Array.isArray(board[r]) || board[r].length !== numCols) {
      throw new Error('board is not rectangular');
    }
  }

  if (
    pos === null ||
    pos === undefined ||
    typeof pos.row !== 'number' ||
    typeof pos.col !== 'number'
  ) {
    throw new Error('pos must be a valid Square with row and col');
  }

  if (pos.row < 0 || pos.row >= numRows || pos.col < 0 || pos.col >= numCols) {
    throw new Error('pos is outside board bounds');
  }

  const piece = board[pos.row][pos.col];
  if (piece === null || piece === undefined) {
    throw new Error('board[pos.row][pos.col] is null or undefined');
  }

  if (color !== 'white' && color !== 'black') {
    throw new Error('color must be white or black');
  }

  if (piece.color !== color) {
    throw new Error('color does not match piece color at pos');
  }

  if (!Array.isArray(directions) || directions.length === 0) {
    throw new Error('directions array must be non-empty');
  }

  for (const dir of directions) {
    if (!Array.isArray(dir) || dir.length !== 2) {
      throw new Error('each direction must be a [rowDelta, colDelta] tuple');
    }
    const [rowDelta, colDelta] = dir;
    if (![-1, 0, 1].includes(rowDelta) || ![-1, 0, 1].includes(colDelta)) {
      throw new Error('direction deltas must be -1, 0, or 1');
    }
    if (rowDelta === 0 && colDelta === 0) {
      throw new Error('direction must have at least one non-zero delta');
    }
  }

  const moves: Move[] = [];

  for (const [rowDelta, colDelta] of directions) {
    let currentRow = pos.row + rowDelta;
    let currentCol = pos.col + colDelta;

    while (
      currentRow >= 0 &&
      currentRow < numRows &&
      currentCol >= 0 &&
      currentCol < numCols
    ) {
      const targetSquare: Square = { row: currentRow, col: currentCol };
      const targetPiece = board[currentRow][currentCol];

      if (targetPiece === null || targetPiece === undefined) {
        // Empty square — include move
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: targetSquare,
        });
      } else if (targetPiece.color !== color) {
        // Enemy piece — include capture and stop
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: targetSquare,
          capturedPiece: targetPiece,
        });
        break;
      } else {
        // Friendly piece — stop without including
        break;
      }

      currentRow += rowDelta;
      currentCol += colDelta;
    }
  }

  return moves;
}