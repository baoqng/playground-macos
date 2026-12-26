// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position, color: Color): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];
  if (piece === null || piece.type !== 'horse' || piece.color !== color) {
    return [];
  }

  const { row, col } = pos;

  const candidates: Array<{ targetRow: number; targetCol: number; legRow: number; legCol: number }> = [
    { targetRow: row - 2, targetCol: col - 1, legRow: row - 1, legCol: col },
    { targetRow: row - 2, targetCol: col + 1, legRow: row - 1, legCol: col },
    { targetRow: row + 2, targetCol: col - 1, legRow: row + 1, legCol: col },
    { targetRow: row + 2, targetCol: col + 1, legRow: row + 1, legCol: col },
    { targetRow: row - 1, targetCol: col - 2, legRow: row, legCol: col - 1 },
    { targetRow: row + 1, targetCol: col - 2, legRow: row, legCol: col - 1 },
    { targetRow: row - 1, targetCol: col + 2, legRow: row, legCol: col + 1 },
    { targetRow: row + 1, targetCol: col + 2, legRow: row, legCol: col + 1 },
  ];

  const moves: Move[] = [];

  for (const { targetRow, targetCol, legRow, legCol } of candidates) {
    // Check if leg square is in bounds and unoccupied
    if (legRow < 0 || legRow > 9 || legCol < 0 || legCol > 8) {
      continue;
    }
    if (board[legRow][legCol] !== null) {
      continue;
    }

    // Check if target is in bounds
    if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
      continue;
    }

    // Check if target is empty or holds an opponent piece
    const targetPiece = board[targetRow][targetCol];
    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    moves.push({
      from: { row: pos.row, col: pos.col },
      to: { row: targetRow, col: targetCol },
    });
  }

  return moves;
}