// bloom-deps:
import type { Piece, Position, Move } from '../types';

export function generateChariotMoves(board: (Piece | null)[][], pos: Position): Move[] {
  try {
    const piece = board[pos.row][pos.col];
    if (piece === null) {
      return [];
    }

    const color = piece.color;
    const moves: Move[] = [];

    const directions: { rowDelta: number; colDelta: number }[] = [
      { rowDelta: -1, colDelta: 0 }, // Up
      { rowDelta: 1, colDelta: 0 },  // Down
      { rowDelta: 0, colDelta: -1 }, // Left
      { rowDelta: 0, colDelta: 1 },  // Right
    ];

    for (const { rowDelta, colDelta } of directions) {
      try {
        let n = 1;
        while (true) {
          const newRow = pos.row + rowDelta * n;
          const newCol = pos.col + colDelta * n;

          // Check bounds
          if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
            break;
          }

          const targetCell = board[newRow][newCol];

          if (targetCell === null) {
            // Empty cell: can move here, continue sliding
            moves.push({ from: { row: pos.row, col: pos.col }, to: { row: newRow, col: newCol } });
          } else {
            // Hit a piece
            if (targetCell.color !== color) {
              // Opposite color: can capture, then stop
              moves.push({ from: { row: pos.row, col: pos.col }, to: { row: newRow, col: newCol } });
            }
            // Same color: stop without including
            break;
          }

          n++;
        }
      } catch (dirError) {
        throw new Error(`generateChariotMoves: error processing direction (${rowDelta},${colDelta}): ${dirError instanceof Error ? dirError.message : String(dirError)}`);
      }
    }

    return moves;
  } catch (error) {
    throw new Error(`generateChariotMoves: failed to generate moves for position (${pos.row},${pos.col}): ${error instanceof Error ? error.message : String(error)}`);
  }
}