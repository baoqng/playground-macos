// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getElephantMoves(board: Board, pos: Position, color: Color): Move[] {
  if (!pos) return [];

  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'elephant' || piece.color !== color) {
    return [];
  }

  const directions: Array<{ dRow: number; dCol: number }> = [
    { dRow: -2, dCol: -2 },
    { dRow: -2, dCol: +2 },
    { dRow: +2, dCol: -2 },
    { dRow: +2, dCol: +2 },
  ];

  const moves: Move[] = [];

  for (const { dRow, dCol } of directions) {
    const toRow = pos.row + dRow;
    const toCol = pos.col + dCol;
    const to: Position = { row: toRow, col: toCol };

    if (!isInBounds(to)) continue;

    if (color === 'red' && toRow < 5) continue;
    if (color === 'black' && toRow > 4) continue;

    const eyeRow = pos.row + dRow / 2;
    const eyeCol = pos.col + dCol / 2;
    const eyeCell = board[eyeRow][eyeCol];
    if (eyeCell != null) continue;

    const targetCell = board[toRow][toCol];
    if (targetCell != null && targetCell.color === color) continue;

    moves.push({ from: pos, to });
  }

  return moves;
}