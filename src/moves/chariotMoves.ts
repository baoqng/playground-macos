// bloom-deps:
import { Board, Position, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  // Check bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // Check piece exists and is a chariot
  if (piece === null || piece.type !== 'chariot') {
    return [];
  }

  const moves: Move[] = [];
  const directions = [
    { dR: -1, dC: 0 }, // Up
    { dR: 1, dC: 0 },  // Down
    { dR: 0, dC: -1 }, // Left
    { dR: 0, dC: 1 },  // Right
  ];

  for (const { dR, dC } of directions) {
    let n = 1;
    while (true) {
      const targetRow = row + n * dR;
      const targetCol = col + n * dC;

      // Check bounds
      if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
        break;
      }

      const targetPiece = board[targetRow][targetCol];

      if (targetPiece === null) {
        // Empty square — add move and continue
        moves.push({ from: { row, col }, to: { row: targetRow, col: targetCol } });
      } else if (targetPiece.color !== piece.color) {
        // Opponent piece — capture and stop
        moves.push({ from: { row, col }, to: { row: targetRow, col: targetCol } });
        break;
      } else {
        // Same color piece — stop without adding
        break;
      }

      n++;
    }
  }

  return moves;
}