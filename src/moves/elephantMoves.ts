// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getElephantMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Check pos bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Check piece at pos
  const piece = board[row][col];
  if (!piece || piece.type !== 'elephant' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  // Four diagonal directions: [rowDelta, colDelta]
  const directions: [number, number][] = [
    [-2, -2],
    [-2, +2],
    [+2, -2],
    [+2, +2],
  ];

  for (const [dr, dc] of directions) {
    const targetRow = row + dr;
    const targetCol = col + dc;

    // Check target within board bounds
    if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
      continue;
    }

    // River restriction
    if (color === 'red' && targetRow < 5) {
      continue;
    }
    if (color === 'black' && targetRow > 4) {
      continue;
    }

    // Check blocking eye (midpoint between current pos and target)
    const eyeRow = row + dr / 2;
    const eyeCol = col + dc / 2;
    if (board[eyeRow][eyeCol] !== null) {
      continue;
    }

    // Check target cell: must be empty or contain opponent piece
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