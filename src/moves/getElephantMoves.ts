// bloom-deps:
import { Board, Position, PieceType, Color } from '../types';

export function getElephantMoves(board: Board, pos: Position): Position[] {
  try {
    const { row, col } = pos;

    // Guard: validate position bounds
    if (row < 0 || row > 9 || col < 0 || col > 8) {
      return [];
    }

    // Guard: check cell exists and is an Elephant
    const piece = board[row]?.[col];
    if (piece === null || piece === undefined) {
      return [];
    }
    if (piece.type !== PieceType.ELEPHANT) {
      return [];
    }

    const color = piece.color;

    // Four candidate moves: [rowOffset, colOffset, eyeRowOffset, eyeColOffset]
    const candidates: Array<{ dr: number; dc: number; er: number; ec: number }> = [
      { dr: -2, dc: -2, er: -1, ec: -1 },
      { dr: -2, dc: +2, er: -1, ec: +1 },
      { dr: +2, dc: -2, er: +1, ec: -1 },
      { dr: +2, dc: +2, er: +1, ec: +1 },
    ];

    const result: Position[] = [];

    for (const { dr, dc, er, ec } of candidates) {
      try {
        const targetRow = row + dr;
        const targetCol = col + dc;
        const eyeRow = row + er;
        const eyeCol = col + ec;

        // (1) Target must be on the board
        if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
          continue;
        }

        // (2) River constraint
        if (color === Color.BLACK) {
          // Black Elephant must stay in rows 0–4
          if (targetRow < 0 || targetRow > 4) {
            continue;
          }
        } else {
          // Red Elephant must stay in rows 5–9
          if (targetRow < 5 || targetRow > 9) {
            continue;
          }
        }

        // (3) The blocking ('eye') point must be empty
        const eyeCell = board[eyeRow]?.[eyeCol];
        if (eyeCell !== null && eyeCell !== undefined) {
          continue;
        }

        // (4) Target cell must be empty or contain an enemy piece
        const targetCell = board[targetRow]?.[targetCol];
        if (targetCell !== null && targetCell !== undefined) {
          // There is a piece at the target; it must be an enemy
          if (targetCell.color === color) {
            continue;
          }
        }

        result.push({ row: targetRow, col: targetCol });
      } catch (candidateError) {
        // Log but continue processing other candidates
        console.error('Error processing elephant candidate move:', candidateError);
      }
    }

    return result;
  } catch (error) {
    console.error('Error in getElephantMoves:', error);
    return [];
  }
}