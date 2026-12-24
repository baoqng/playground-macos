// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { isOnBoard, isInPalace } from '../types';

export function getGeneralMoves(board: Board, pos: Position, color: Color): Move[] {
  // Validate board is a 10x9 array
  if (!board || !Array.isArray(board) || board.length !== 10) {
    return [];
  }
  for (let r = 0; r < 10; r++) {
    if (!Array.isArray(board[r]) || board[r].length !== 9) {
      return [];
    }
  }

  // Validate pos
  if (pos == null) {
    return [];
  }

  const { row, col } = pos;

  // Validate pos is within board bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate the piece at pos is a general of the given color
  const piece = board[row][col];
  if (!piece || piece.type !== 'general' || piece.color !== color) {
    return [];
  }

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

    // Check isOnBoard first
    if (!isOnBoard({ row: tR, col: tC })) {
      continue;
    }

    // Check isInPalace only if isOnBoard returned true
    if (!isInPalace({ row: tR, col: tC }, color)) {
      continue;
    }

    // Check target cell is empty or contains an opponent's piece
    const target = board[tR][tC];
    if (target !== null && target.color === color) {
      continue;
    }

    moves.push({
      from: { row, col },
      to: { row: tR, col: tC },
    });
  }

  return moves;
}