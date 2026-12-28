// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position, color: Color): Move[] {
  // Validate pos bounds
  if (
    pos.row < 0 || pos.row > 9 ||
    pos.col < 0 || pos.col > 8
  ) {
    return [];
  }

  // Validate piece at pos
  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'horse' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  // Define legs and their corresponding diagonal destinations
  const legs: Array<{ legDR: number; legDC: number; destinations: Array<{ dR: number; dC: number }> }> = [
    // Leg up: [R-1][C], destinations [R-2][C-1] and [R-2][C+1]
    { legDR: -1, legDC: 0, destinations: [{ dR: -2, dC: -1 }, { dR: -2, dC: 1 }] },
    // Leg down: [R+1][C], destinations [R+2][C-1] and [R+2][C+1]
    { legDR: 1, legDC: 0, destinations: [{ dR: 2, dC: -1 }, { dR: 2, dC: 1 }] },
    // Leg left: [R][C-1], destinations [R-1][C-2] and [R+1][C-2]
    { legDR: 0, legDC: -1, destinations: [{ dR: -1, dC: -2 }, { dR: 1, dC: -2 }] },
    // Leg right: [R][C+1], destinations [R-1][C+2] and [R+1][C+2]
    { legDR: 0, legDC: 1, destinations: [{ dR: -1, dC: 2 }, { dR: 1, dC: 2 }] },
  ];

  for (const leg of legs) {
    const legRow = pos.row + leg.legDR;
    const legCol = pos.col + leg.legDC;

    // Check leg is within bounds
    if (legRow < 0 || legRow > 9 || legCol < 0 || legCol > 8) {
      continue;
    }

    // Check leg is not occupied
    if (board[legRow][legCol] !== null) {
      continue;
    }

    // Check each destination
    for (const dest of leg.destinations) {
      const destRow = pos.row + dest.dR;
      const destCol = pos.col + dest.dC;

      // Check destination is within bounds
      if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) {
        continue;
      }

      // Check destination is empty or occupied by opponent
      const destPiece = board[destRow][destCol];
      if (destPiece === null || destPiece.color !== color) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: destRow, col: destCol },
        });
      }
    }
  }

  return moves;
}