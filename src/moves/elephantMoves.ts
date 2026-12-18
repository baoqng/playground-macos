// bloom-deps:
import { Board, Position } from '../types';

export function getElephantMoves(board: Board, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  const color = piece.color;
  const moves: Position[] = [];

  const deltas: [number, number][] = [
    [-2, -2],
    [-2, 2],
    [2, -2],
    [2, 2],
  ];

  for (const [dR, dC] of deltas) {
    const destRow = pos.row + dR;
    const destCol = pos.col + dC;

    // Check destination bounds
    if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) {
      continue;
    }

    // Check river constraint
    if (color === 'red' && destRow < 5) {
      continue;
    }
    if (color === 'black' && destRow > 4) {
      continue;
    }

    // Check blocking eye (intervening square)
    const eyeRow = pos.row + dR / 2;
    const eyeCol = pos.col + dC / 2;
    if (board[eyeRow][eyeCol] !== null) {
      continue;
    }

    // Check destination: must be empty or enemy piece
    const destPiece = board[destRow][destCol];
    if (destPiece !== null && destPiece.color === color) {
      continue;
    }

    moves.push({ row: destRow, col: destCol });
  }

  return moves;
}