// bloom-deps:
import { Board, Position, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  // Check preconditions: return [] if pos is out of bounds or cell is null or not a horse
  if (row < 0 || row > 9 || col < 0 || col > 8) return [];
  const piece = board[row][col];
  if (piece === null || piece.type !== 'horse') return [];

  const moves: Move[] = [];

  // Define the 8 L-shaped moves with their corresponding leg squares
  // Each entry: [targetRowDelta, targetColDelta, legRowDelta, legColDelta]
  const candidates: Array<{ targetRow: number; targetCol: number; legRow: number; legCol: number }> = [
    { targetRow: row - 2, targetCol: col - 1, legRow: row - 1, legCol: col },
    { targetRow: row - 2, targetCol: col + 1, legRow: row - 1, legCol: col },
    { targetRow: row + 2, targetCol: col - 1, legRow: row + 1, legCol: col },
    { targetRow: row + 2, targetCol: col + 1, legRow: row + 1, legCol: col },
    { targetRow: row - 1, targetCol: col - 2, legRow: row, legCol: col - 1 },
    { targetRow: row - 1, targetCol: col + 2, legRow: row, legCol: col + 1 },
    { targetRow: row + 1, targetCol: col - 2, legRow: row, legCol: col - 1 },
    { targetRow: row + 1, targetCol: col + 2, legRow: row, legCol: col + 1 },
  ];

  for (const { targetRow, targetCol, legRow, legCol } of candidates) {
    // Check target is in bounds
    if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) continue;

    // Check leg square is in bounds (should always be if piece is on valid board, but be safe)
    if (legRow < 0 || legRow > 9 || legCol < 0 || legCol > 8) continue;

    // Check leg square is not blocked
    if (board[legRow][legCol] !== null) continue;

    // Check target square: must be empty or contain an opponent's piece
    const targetPiece = board[targetRow][targetCol];
    if (targetPiece !== null && targetPiece.color === piece.color) continue;

    moves.push({
      from: { row, col },
      to: { row: targetRow, col: targetCol },
    });
  }

  return moves;
}