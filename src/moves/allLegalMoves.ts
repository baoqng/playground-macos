// bloom-deps:
import { Board, Color, Move, CastlingRights } from '../types';
import { getLegalMoves } from './legalMoves';

export function getAllLegalMoves(
  board: Board,
  color: Color,
  enPassantTarget: { row: number; col: number } | null,
  castlingRights: CastlingRights
): Move[] {
  try {
    const result: Move[] = [];

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        try {
          const piece = board[row][col];
          if (piece !== null && piece.color === color) {
            try {
              const moves = getLegalMoves(
                board,
                row,
                col,
                color,
                enPassantTarget,
                castlingRights
              );
              result.push(...moves);
            } catch (legalMovesError) {
              throw new Error(
                `Error getting legal moves for piece at [${row}][${col}]: ${
                  legalMovesError instanceof Error
                    ? legalMovesError.message
                    : String(legalMovesError)
                }`
              );
            }
          }
        } catch (squareError) {
          if (
            squareError instanceof Error &&
            squareError.message.startsWith('Error getting legal moves')
          ) {
            throw squareError;
          }
          throw new Error(
            `Error processing square [${row}][${col}]: ${
              squareError instanceof Error
                ? squareError.message
                : String(squareError)
            }`
          );
        }
      }
    }

    return result;
  } catch (error) {
    throw new Error(
      `getAllLegalMoves failed for color "${color}": ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}