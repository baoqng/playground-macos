// bloom-deps:
import { Board, Color, Move } from '../types';

export function getSlidingMoves(
  board: Board,
  row: number,
  col: number,
  color: Color,
  directions: [number, number][]
): Move[] {
  try {
    if (row < 0 || row > 7 || col < 0 || col > 7) {
      return [];
    }

    if (!directions || directions.length === 0) {
      return [];
    }

    const moves: Move[] = [];

    for (const [dR, dC] of directions) {
      try {
        for (let n = 1; n <= 7; n++) {
          const targetRow = row + n * dR;
          const targetCol = col + n * dC;

          if (targetRow < 0 || targetRow > 7 || targetCol < 0 || targetCol > 7) {
            break;
          }

          const targetCell = board[targetRow][targetCol];

          if (targetCell === null) {
            moves.push({
              fromRow: row,
              fromCol: col,
              toRow: targetRow,
              toCol: targetCol,
              capturedPiece: null,
            });
            continue;
          }

          if (targetCell.color !== color) {
            moves.push({
              fromRow: row,
              fromCol: col,
              toRow: targetRow,
              toCol: targetCol,
              capturedPiece: targetCell,
            });
            break;
          }

          if (targetCell.color === color) {
            break;
          }
        }
      } catch (directionError) {
        throw new Error(
          `getSlidingMoves: error processing direction [${dR},${dC}]: ${
            directionError instanceof Error ? directionError.message : String(directionError)
          }`
        );
      }
    }

    return moves;
  } catch (err) {
    throw new Error(
      `getSlidingMoves: failed to generate sliding moves for piece at [${row},${col}]: ${
        err instanceof Error ? err.message : String(err)
      }`
    );
  }
}