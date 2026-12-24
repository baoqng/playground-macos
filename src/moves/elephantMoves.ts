// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getElephantMoves(board: Board, pos: Position | null, color: Color): Move[] {
  if (pos === null) return [];

  const piece = board[pos.row][pos.col];
  if (piece === null || piece.type !== 'elephant' || piece.color !== color) {
    return [];
  }

  const row = pos.row;
  const col = pos.col;

  const riverMin = color === 'red' ? 5 : 0;
  const riverMax = color === 'red' ? 9 : 4;

  const diagonals: Array<{ dRow: number; dCol: number; eyeRow: number; eyeCol: number }> = [
    { dRow: -2, dCol: -2, eyeRow: row - 1, eyeCol: col - 1 },
    { dRow: -2, dCol: +2, eyeRow: row - 1, eyeCol: col + 1 },
    { dRow: +2, dCol: -2, eyeRow: row + 1, eyeCol: col - 1 },
    { dRow: +2, dCol: +2, eyeRow: row + 1, eyeCol: col + 1 },
  ];

  const moves: Move[] = [];

  for (const { dRow, dCol, eyeRow, eyeCol } of diagonals) {
    const destRow = row + dRow;
    const destCol = col + dCol;

    // Check bounds
    if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) continue;

    // Check river constraint
    if (destRow < riverMin || destRow > riverMax) continue;

    // Check eye is not blocked
    if (board[eyeRow][eyeCol] !== null) continue;

    // Check destination doesn't contain same-color piece
    const destPiece = board[destRow][destCol];
    if (destPiece !== null && destPiece.color === color) continue;

    moves.push({
      from: { row: pos.row, col: pos.col },
      to: { row: destRow, col: destCol },
    });
  }

  return moves;
}