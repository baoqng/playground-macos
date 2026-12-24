// bloom-deps:
import { Piece, Color, Move } from '../types';

export function getHorseMoves(
  board: (Piece | null)[][],
  row: number,
  col: number,
  color: Color
): Move[] {
  // Validate bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece at position
  const piece = board[row][col];
  if (piece === null || piece.type !== 'horse' || piece.color !== color) {
    return [];
  }

  // Eight candidate moves: [deltaRow, deltaCol, legDeltaRow, legDeltaCol]
  const candidates: Array<{ tR: number; tC: number; legR: number; legC: number }> = [
    { tR: row - 2, tC: col - 1, legR: row - 1, legC: col },
    { tR: row - 2, tC: col + 1, legR: row - 1, legC: col },
    { tR: row + 2, tC: col - 1, legR: row + 1, legC: col },
    { tR: row + 2, tC: col + 1, legR: row + 1, legC: col },
    { tR: row - 1, tC: col - 2, legR: row, legC: col - 1 },
    { tR: row - 1, tC: col + 2, legR: row, legC: col + 1 },
    { tR: row + 1, tC: col - 2, legR: row, legC: col - 1 },
    { tR: row + 1, tC: col + 2, legR: row, legC: col + 1 },
  ];

  const moves: Move[] = [];

  for (const { tR, tC, legR, legC } of candidates) {
    // Check target is within bounds
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    // Check leg blocker is null
    if (board[legR][legC] !== null) {
      continue;
    }

    // Check target cell is empty or has opponent piece
    const targetPiece = board[tR][tC];
    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    moves.push({
      from: { row, col },
      to: { row: tR, col: tC },
    });
  }

  return moves;
}