// bloom-deps:
import { Board, Position, Move } from '../types';

export function getElephantMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  // Check bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // If null or not an elephant, return []
  if (piece === null || piece.type !== 'elephant') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  const diagonalOffsets = [
    [-2, -2],
    [-2, +2],
    [+2, -2],
    [+2, +2],
  ];

  for (const [dR, dC] of diagonalOffsets) {
    const tR = row + dR;
    const tC = col + dC;

    // Must be on the board
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    // Must stay on own side of river
    if (color === 'red' && tR < 5) {
      continue;
    }
    if (color === 'black' && tR > 4) {
      continue;
    }

    // Check blocking eye cell
    const eyeR = row + dR / 2;
    const eyeC = col + dC / 2;
    if (board[eyeR][eyeC] !== null) {
      continue;
    }

    // Target cell must be null or opposite color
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