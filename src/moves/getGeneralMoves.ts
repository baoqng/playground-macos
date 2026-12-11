// bloom-deps:
import { Board, Position, PieceType, Color } from '../types';

export function getGeneralMoves(board: Board, pos: Position): Position[] {
  try {
    const piece = board[pos.row][pos.col];

    if (piece === null || piece === undefined) {
      return [];
    }

    if (piece.type !== PieceType.GENERAL) {
      return [];
    }

    const color = piece.color;

    const palaceBounds = color === Color.BLACK
      ? { rowMin: 0, rowMax: 2, colMin: 3, colMax: 5 }
      : { rowMin: 7, rowMax: 9, colMin: 3, colMax: 5 };

    const candidates: Position[] = [
      { row: pos.row - 1, col: pos.col },
      { row: pos.row + 1, col: pos.col },
      { row: pos.row, col: pos.col - 1 },
      { row: pos.row, col: pos.col + 1 },
    ];

    const result: Position[] = [];

    for (const candidate of candidates) {
      try {
        const { row, col } = candidate;

        if (
          row < palaceBounds.rowMin ||
          row > palaceBounds.rowMax ||
          col < palaceBounds.colMin ||
          col > palaceBounds.colMax
        ) {
          continue;
        }

        const targetPiece = board[row][col];

        if (targetPiece === null || targetPiece === undefined) {
          result.push(candidate);
        } else if (targetPiece.color !== color) {
          result.push(candidate);
        }
      } catch (candidateError) {
        console.error('Error evaluating candidate move for General:', candidateError);
      }
    }

    return result;
  } catch (error) {
    console.error('Error in getGeneralMoves:', error);
    return [];
  }
}