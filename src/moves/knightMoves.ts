// bloom-deps:
import { Board, Color, Move } from '../types';

export function getKnightMoves(
  board: Board,
  row: number,
  col: number,
  color: Color
): Move[] {
  try {
    if (row < 0 || row > 7 || col < 0 || col > 7) {
      return [];
    }

    const piece = board[row][col];
    if (piece === null || piece === undefined) {
      return [];
    }
    if (piece.type !== 'knight' || piece.color !== color) {
      return [];
    }

    const offsets: [number, number][] = [
      [-2, -1], [-2, 1],
      [-1, -2], [-1, 2],
      [1, -2],  [1, 2],
      [2, -1],  [2, 1],
    ];

    const moves: Move[] = [];

    for (const [dR, dC] of offsets) {
      try {
        const targetRow = row + dR;
        const targetCol = col + dC;

        if (targetRow < 0 || targetRow > 7 || targetCol < 0 || targetCol > 7) {
          continue;
        }

        const targetPiece = board[targetRow][targetCol];

        if (targetPiece === null || targetPiece === undefined) {
          moves.push({
            fromRow: row,
            fromCol: col,
            toRow: targetRow,
            toCol: targetCol,
          });
        } else if (targetPiece.color !== color) {
          moves.push({
            fromRow: row,
            fromCol: col,
            toRow: targetRow,
            toCol: targetCol,
            capturedPiece: targetPiece,
          });
        }
      } catch (offsetError) {
        console.error(`Error processing knight offset [${dR}, ${dC}] from [${row}, ${col}]:`, offsetError);
      }
    }

    return moves;
  } catch (error) {
    console.error(`Error generating knight moves for [${row}, ${col}]:`, error);
    return [];
  }
}