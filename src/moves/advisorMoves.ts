// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getAdvisorMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Check if position is within board bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Check if the cell contains an advisor of the given color
  const piece = board[row][col];
  if (piece === null || piece.type !== 'advisor' || piece.color !== color) {
    return [];
  }

  // Define palace bounds based on color
  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  // Diagonal offsets
  const offsets = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc } of offsets) {
    const toRow = row + dr;
    const toCol = col + dc;

    // Check palace bounds
    if (
      toRow < palaceRowMin ||
      toRow > palaceRowMax ||
      toCol < palaceColMin ||
      toCol > palaceColMax
    ) {
      continue;
    }

    // Check target cell: must be null or contain an enemy piece
    const target = board[toRow][toCol];
    if (target !== null && target.color === color) {
      continue;
    }

    moves.push({
      from: { row, col },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}