// bloom-deps:
import type { Piece, Color } from '../types';
import { findGeneral } from './findGeneral';
import { isFlyingGeneral } from './isFlyingGeneral';
import { generateAllMoves } from '../moves/generateAllMoves';

export function isInCheck(board: (Piece | null)[][], color: Color): boolean {
  try {
    const generalPos = findGeneral(board, color);
    if (generalPos === null) {
      return false;
    }

    const opponentColor: Color = color === 'red' ? 'black' : 'red';

    for (let row = 0; row <= 9; row++) {
      for (let col = 0; col <= 8; col++) {
        try {
          const cell = board[row] != null ? board[row][col] : null;
          if (cell === null || cell === undefined) {
            continue;
          }
          if (cell.color !== opponentColor) {
            continue;
          }

          let moves;
          try {
            moves = generateAllMoves(board, { row, col });
          } catch (moveErr) {
            console.error(
              `isInCheck: error generating moves for opponent piece at [${row}][${col}]:`,
              moveErr
            );
            continue;
          }

          if (moves === null || moves === undefined) {
            continue;
          }

          for (const move of moves) {
            if (
              move != null &&
              move.to != null &&
              move.to.row === generalPos.row &&
              move.to.col === generalPos.col
            ) {
              return true;
            }
          }
        } catch (cellErr) {
          console.error(
            `isInCheck: error processing cell [${row}][${col}]:`,
            cellErr
          );
        }
      }
    }

    try {
      const flyingGeneral = isFlyingGeneral(board);
      if (flyingGeneral === true) {
        return true;
      }
    } catch (flyingErr) {
      console.error('isInCheck: error checking flying general:', flyingErr);
    }

    return false;
  } catch (err) {
    console.error('isInCheck: unexpected error:', err);
    return false;
  }
}