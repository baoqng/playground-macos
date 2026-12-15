// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getGeneralMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Check bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Check piece at position
  const piece = board[row][col];
  if (piece === null || piece === undefined) {
    return [];
  }
  if (piece.type !== 'general' || piece.color !== color) {
    return [];
  }

  // Define palace boundaries
  const palaceRows = color === 'red' ? [7, 8, 9] : [0, 1, 2];
  const palaceCols = [3, 4, 5];

  // Cardinal directions: up, down, left, right
  const directions = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc } of directions) {
    const tR = row + dr;
    const tC = col + dc;

    // Check board bounds
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    // Check palace bounds
    if (!palaceRows.includes(tR) || !palaceCols.includes(tC)) {
      continue;
    }

    // Check destination: empty or opponent
    const target = board[tR][tC];
    if (target !== null && target !== undefined && target.color === color) {
      continue;
    }

    moves.push({
      from: { row, col },
      to: { row: tR, col: tC },
    });
  }

  return moves;
}