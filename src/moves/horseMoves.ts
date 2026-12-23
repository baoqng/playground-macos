// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getHorseMoves(board: Board, pos: Position | null | undefined, color: Color): Move[] {
  if (pos == null) return [];

  if (!board || !Array.isArray(board)) return [];

  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) return [];

  const boardRow = board[row];
  if (!boardRow || !Array.isArray(boardRow)) return [];

  const piece = boardRow[col];
  if (piece == null) return [];
  if (piece.type !== 'horse') return [];
  if (piece.color !== color) return [];

  const moves: Move[] = [];

  const candidates: Array<{ target: [number, number]; leg: [number, number] }> = [
    { target: [row - 2, col - 1], leg: [row - 1, col] },
    { target: [row - 2, col + 1], leg: [row - 1, col] },
    { target: [row + 2, col - 1], leg: [row + 1, col] },
    { target: [row + 2, col + 1], leg: [row + 1, col] },
    { target: [row - 1, col - 2], leg: [row, col - 1] },
    { target: [row - 1, col + 2], leg: [row, col + 1] },
    { target: [row + 1, col - 2], leg: [row, col - 1] },
    { target: [row + 1, col + 2], leg: [row, col + 1] },
  ];

  for (const { target, leg } of candidates) {
    const [legRow, legCol] = leg;
    const [targetRow, targetCol] = target;

    if (
      legRow < 0 || legRow > 9 || legCol < 0 || legCol > 8
    ) continue;

    if (!board[legRow] || !Array.isArray(board[legRow])) continue;
    const legCell = board[legRow][legCol];
    if (legCell !== null && legCell !== undefined) continue;

    if (!isInBounds({ row: targetRow, col: targetCol })) continue;

    if (!board[targetRow] || !Array.isArray(board[targetRow])) continue;
    const targetCell = board[targetRow][targetCol];

    if (targetCell !== null && targetCell !== undefined && targetCell.color === color) continue;

    moves.push({
      from: { row, col },
      to: { row: targetRow, col: targetCol },
    });
  }

  return moves;
}