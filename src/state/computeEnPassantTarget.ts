// bloom-deps:
import { Move, Board } from '../types';

export function computeEnPassantTarget(move: Move, board: Board): { row: number; col: number } | null {
  try {
    const fromRow = move.from.row;
    const fromCol = move.from.col;
    const toRow = move.to.row;

    if (fromRow < 0 || fromRow > 7 || fromCol < 0 || fromCol > 7) {
      return null;
    }

    if (toRow < 0 || toRow > 7 || move.to.col < 0 || move.to.col > 7) {
      return null;
    }

    const piece = board[fromRow] != null ? board[fromRow][fromCol] : null;

    if (piece == null) {
      return null;
    }

    if (piece.type !== 'pawn') {
      return null;
    }

    const rowDiff = Math.abs(toRow - fromRow);
    if (rowDiff !== 2) {
      return null;
    }

    const targetRow = (fromRow + toRow) / 2;
    const targetCol = fromCol;

    return { row: targetRow, col: targetCol };
  } catch (error) {
    const context = `computeEnPassantTarget failed for move from (${move?.from?.row},${move?.from?.col}) to (${move?.to?.row},${move?.to?.col})`;
    throw new Error(`${context}: ${error instanceof Error ? error.message : String(error)}`);
  }
}