// bloom-deps:
import { Board, Position, PieceType, Color } from '../types';

export function getSoldierMoves(board: Board, pos: Position): Position[] {
  try {
    if (pos == null) return [];
    if (pos.row == null || pos.col == null) return [];

    const { row, col } = pos;

    if (row < 0 || row > 9 || col < 0 || col > 8) return [];

    const piece = board[row][col];
    if (piece == null) return [];
    if (piece.type !== PieceType.SOLDIER) return [];

    const color = piece.color;
    const candidates: Position[] = [];

    if (color === Color.RED) {
      const hasCrossedRiver = row <= 4;

      // Forward for Red = decreasing row
      candidates.push({ row: row - 1, col });

      if (hasCrossedRiver) {
        // Also allow sideways
        candidates.push({ row, col: col - 1 });
        candidates.push({ row, col: col + 1 });
      }
    } else {
      // BLACK
      const hasCrossedRiver = row >= 5;

      // Forward for Black = increasing row
      candidates.push({ row: row + 1, col });

      if (hasCrossedRiver) {
        // Also allow sideways
        candidates.push({ row, col: col - 1 });
        candidates.push({ row, col: col + 1 });
      }
    }

    const validMoves: Position[] = [];

    for (const candidate of candidates) {
      try {
        const { row: r, col: c } = candidate;

        // Check on-board
        if (r < 0 || r > 9 || c < 0 || c > 8) continue;

        const targetCell = board[r][c];

        // Empty cell or enemy piece
        if (targetCell == null || targetCell.color !== color) {
          validMoves.push({ row: r, col: c });
        }
      } catch (candidateError) {
        // Skip invalid candidate
        continue;
      }
    }

    return validMoves;
  } catch (error) {
    // Never let errors bubble unwrapped
    console.error('Error in getSoldierMoves:', error);
    return [];
  }
}