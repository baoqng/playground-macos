// bloom-deps:
import { Board, Color, Move } from './types';
import { getPseudoLegalMoves } from './moves/getPseudoLegalMoves';
import { applyMove } from './applyMove';
import { isInCheck } from './isInCheck';
import { isGeneralsFacing } from './isGeneralsFacing';

export function getLegalMoves(board: Board, color: Color): Move[] {
  if (color !== 'red' && color !== 'black') {
    return [];
  }

  const pseudoLegalMoves: Move[] = [];

  try {
    for (let r = 0; r <= 9; r++) {
      for (let c = 0; c <= 8; c++) {
        const piece = board[r][c];
        if (piece !== null && piece !== undefined && piece.color === color) {
          try {
            const moves = getPseudoLegalMoves(board, { row: r, col: c });
            for (const move of moves) {
              pseudoLegalMoves.push(move);
            }
          } catch (err) {
            throw new Error(
              `getLegalMoves: error getting pseudo-legal moves for piece at [${r}][${c}]: ${err instanceof Error ? err.message : String(err)}`
            );
          }
        }
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('getLegalMoves:')) {
      throw err;
    }
    throw new Error(
      `getLegalMoves: error iterating board cells: ${err instanceof Error ? err.message : String(err)}`
    );
  }

  const legalMoves: Move[] = [];

  for (const move of pseudoLegalMoves) {
    try {
      let newBoard: Board;
      try {
        newBoard = applyMove(board, move);
      } catch (err) {
        throw new Error(
          `getLegalMoves: error applying move from [${move.from.row}][${move.from.col}] to [${move.to.row}][${move.to.col}]: ${err instanceof Error ? err.message : String(err)}`
        );
      }

      let inCheck: boolean;
      try {
        inCheck = isInCheck(newBoard, color);
      } catch (err) {
        throw new Error(
          `getLegalMoves: error checking if in check after move from [${move.from.row}][${move.from.col}] to [${move.to.row}][${move.to.col}]: ${err instanceof Error ? err.message : String(err)}`
        );
      }

      if (inCheck) {
        continue;
      }

      let generalsFacing: boolean;
      try {
        generalsFacing = isGeneralsFacing(newBoard);
      } catch (err) {
        throw new Error(
          `getLegalMoves: error checking flying general after move from [${move.from.row}][${move.from.col}] to [${move.to.row}][${move.to.col}]: ${err instanceof Error ? err.message : String(err)}`
        );
      }

      if (generalsFacing) {
        continue;
      }

      legalMoves.push(move);
    } catch (err) {
      throw new Error(
        `getLegalMoves: error filtering move: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  }

  return legalMoves;
}