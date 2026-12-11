// bloom-deps:
import { Board, Color, Move } from './types';
import { getLegalMoves } from './getLegalMoves';

export function getAllLegalMoves(board: Board, color: Color): Move[] {
  const result: Move[] = [];

  try {
    for (let r = 0; r <= 9; r++) {
      for (let c = 0; c <= 8; c++) {
        try {
          const piece = board[r][c];
          if (piece !== null && piece !== undefined && piece.color === color) {
            try {
              const moves = getLegalMoves(board, { row: r, col: c });
              result.push(...moves);
            } catch (legalMovesError) {
              throw new Error(
                `getAllLegalMoves: error getting legal moves for piece at [${r}][${c}]: ${legalMovesError instanceof Error ? legalMovesError.message : String(legalMovesError)}`
              );
            }
          }
        } catch (cellError) {
          if (cellError instanceof Error && cellError.message.startsWith('getAllLegalMoves:')) {
            throw cellError;
          }
          throw new Error(
            `getAllLegalMoves: error processing cell [${r}][${c}]: ${cellError instanceof Error ? cellError.message : String(cellError)}`
          );
        }
      }
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('getAllLegalMoves:')) {
      throw error;
    }
    throw new Error(
      `getAllLegalMoves: unexpected error while iterating board: ${error instanceof Error ? error.message : String(error)}`
    );
  }

  return result;
}