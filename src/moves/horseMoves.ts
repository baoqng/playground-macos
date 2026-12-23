// bloom-deps:
import { Board, Position } from '../types';

export function getHorseMoves(board: Board, pos: Position): Position[] {
  const { row, col } = pos;

  // Return [] if pos is out of bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // Return [] if no piece or not a horse
  if (piece === null || piece.type !== 'horse') {
    return [];
  }

  const horseColor = piece.color;
  const results: Position[] = [];

  // Define the 4 leg directions and their corresponding 2 destinations each
  const moves: Array<{ leg: { dr: number; dc: number }; dests: Array<{ dr: number; dc: number }> }> = [
    // Step up: leg [R-1, C], destinations [R-2, C-1] and [R-2, C+1]
    {
      leg: { dr: -1, dc: 0 },
      dests: [
        { dr: -2, dc: -1 },
        { dr: -2, dc: 1 },
      ],
    },
    // Step down: leg [R+1, C], destinations [R+2, C-1] and [R+2, C+1]
    {
      leg: { dr: 1, dc: 0 },
      dests: [
        { dr: 2, dc: -1 },
        { dr: 2, dc: 1 },
      ],
    },
    // Step left: leg [R, C-1], destinations [R-1, C-2] and [R+1, C-2]
    {
      leg: { dr: 0, dc: -1 },
      dests: [
        { dr: -1, dc: -2 },
        { dr: 1, dc: -2 },
      ],
    },
    // Step right: leg [R, C+1], destinations [R-1, C+2] and [R+1, C+2]
    {
      leg: { dr: 0, dc: 1 },
      dests: [
        { dr: -1, dc: 2 },
        { dr: 1, dc: 2 },
      ],
    },
  ];

  for (const move of moves) {
    const legRow = row + move.leg.dr;
    const legCol = col + move.leg.dc;

    // Check if leg square is within bounds
    if (legRow < 0 || legRow > 9 || legCol < 0 || legCol > 8) {
      continue;
    }

    // Check if leg square is blocked
    if (board[legRow][legCol] !== null) {
      continue;
    }

    // Check each destination
    for (const dest of move.dests) {
      const destRow = row + dest.dr;
      const destCol = col + dest.dc;

      // Check destination bounds
      if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) {
        continue;
      }

      const destPiece = board[destRow][destCol];

      // Destination must be empty or contain an opponent's piece
      if (destPiece === null || destPiece.color !== horseColor) {
        results.push({ row: destRow, col: destCol });
      }
    }
  }

  return results;
}