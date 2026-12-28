// bloom-deps:
import { Board, Position, Move } from '../types';

export function getElephantMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  const piece = board[row][col];
  if (!piece || piece.type !== 'elephant') {
    return [];
  }

  const color = piece.color;

  const diagonals = [
    { dr: -2, dc: -2, eyeDr: -1, eyeDc: -1 },
    { dr: -2, dc: +2, eyeDr: -1, eyeDc: +1 },
    { dr: +2, dc: -2, eyeDr: +1, eyeDc: -1 },
    { dr: +2, dc: +2, eyeDr: +1, eyeDc: +1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc, eyeDr, eyeDc } of diagonals) {
    const targetRow = row + dr;
    const targetCol = col + dc;
    const eyeRow = row + eyeDr;
    const eyeCol = col + eyeDc;

    // Check target is in bounds
    if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
      continue;
    }

    // Check river constraint
    if (color === 'red' && (targetRow < 5 || targetRow > 9)) {
      continue;
    }
    if (color === 'black' && (targetRow < 0 || targetRow > 4)) {
      continue;
    }

    // Check eye (blocking) square is not occupied
    if (board[eyeRow][eyeCol] !== null) {
      continue;
    }

    // Check target square
    const targetPiece = board[targetRow][targetCol];
    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    moves.push({
      from: { row, col },
      to: { row: targetRow, col: targetCol },
    });
  }

  return moves;
}