// bloom-deps:
import { BoardState, Move, Position } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getKingBasicMoves(board: BoardState, position: Position): Move[] {
  const moves: Move[] = [];

  try {
    const { row, col } = position;

    if (!isInBounds(row, col)) {
      return moves;
    }

    const piece = board[row] != null ? board[row][col] : null;

    if (piece == null) {
      return moves;
    }

    const directions: Array<{ dRow: number; dCol: number }> = [
      { dRow: -1, dCol: -1 },
      { dRow: -1, dCol: 0 },
      { dRow: -1, dCol: 1 },
      { dRow: 0, dCol: -1 },
      { dRow: 0, dCol: 1 },
      { dRow: 1, dCol: -1 },
      { dRow: 1, dCol: 0 },
      { dRow: 1, dCol: 1 },
    ];

    for (const { dRow, dCol } of directions) {
      try {
        const toRow = row + dRow;
        const toCol = col + dCol;

        if (!isInBounds(toRow, toCol)) {
          continue;
        }

        const targetRow = board[toRow];
        if (targetRow == null) {
          continue;
        }

        const targetPiece = targetRow[toCol];

        if (targetPiece != null && targetPiece.color === piece.color) {
          continue;
        }

        const move: Move = {
          from: { row, col },
          to: { row: toRow, col: toCol },
        };

        moves.push(move);
      } catch (dirError) {
        console.error('Error processing king move direction:', dirError);
      }
    }
  } catch (error) {
    console.error('Error generating king basic moves:', error);
  }

  return moves;
}