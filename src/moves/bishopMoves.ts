// bloom-deps:
import { Board, Position, Move, Piece } from '../types';

export function getBishopMoves(board: Board, position: Position): Move[] {
  // Input validation
  if (
    position === null ||
    position === undefined ||
    typeof position.row !== 'number' ||
    typeof position.col !== 'number'
  ) {
    throw new TypeError('position must have numeric row and col properties');
  }

  if (position.row < 0 || position.row > 7 || position.col < 0 || position.col > 7) {
    throw new Error(`position (${position.row}, ${position.col}) is outside the valid range [0, 7]`);
  }

  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('board must be an 8×8 array');
  }

  for (let r = 0; r < 8; r++) {
    if (!Array.isArray(board[r]) || board[r].length !== 8) {
      throw new Error(`board row ${r} must be an array of length 8`);
    }
  }

  const piece = board[position.row][position.col];

  if (piece === null || piece === undefined) {
    throw new Error(`No piece at position (${position.row}, ${position.col})`);
  }

  if (piece.type !== 'bishop') {
    throw new Error(`Piece at (${position.row}, ${position.col}) is not a bishop, found: ${piece.type}`);
  }

  // Directions: up-left, up-right, down-left, down-right
  // row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  // "up" means decreasing row index (toward rank 8), "down" means increasing row index (toward rank 1)
  const directions: Array<{ rowDelta: number; colDelta: number }> = [
    { rowDelta: -1, colDelta: -1 }, // up-left
    { rowDelta: -1, colDelta: 1 },  // up-right
    { rowDelta: 1, colDelta: -1 },  // down-left
    { rowDelta: 1, colDelta: 1 },   // down-right
  ];

  const moves: Move[] = [];

  for (const direction of directions) {
    let currentRow = position.row + direction.rowDelta;
    let currentCol = position.col + direction.colDelta;

    while (currentRow >= 0 && currentRow <= 7 && currentCol >= 0 && currentCol <= 7) {
      const targetSquare = board[currentRow][currentCol];

      if (targetSquare === null || targetSquare === undefined) {
        // Empty square — valid move
        const move: Move = {
          from: { row: position.row, col: position.col },
          to: { row: currentRow, col: currentCol },
        };
        moves.push(move);
      } else {
        // Square occupied
        if (targetSquare.color !== piece.color) {
          // Opponent piece — capture and stop
          const move: Move = {
            from: { row: position.row, col: position.col },
            to: { row: currentRow, col: currentCol },
            capture: targetSquare,
          };
          moves.push(move);
        }
        // Friendly piece or capture — stop sliding in this direction
        break;
      }

      currentRow += direction.rowDelta;
      currentCol += direction.colDelta;
    }
  }

  return moves;
}