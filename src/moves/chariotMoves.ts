// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Validate position bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece at position
  const piece = board[row][col];
  if (piece === null || piece.type !== 'chariot' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  const directions = [
    { dr: -1, dc: 0 }, // up
    { dr: 1, dc: 0 },  // down
    { dr: 0, dc: -1 }, // left
    { dr: 0, dc: 1 },  // right
  ];

  for (const { dr, dc } of directions) {
    let n = 1;
    while (true) {
      const targetRow = row + dr * n;
      const targetCol = col + dc * n;

      // Check bounds
      if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
        break;
      }

      const target = board[targetRow][targetCol];

      if (target === null) {
        // Empty cell: add move and continue
        moves.push({ from: { row, col }, to: { row: targetRow, col: targetCol } });
      } else if (target.color !== color) {
        // Opponent piece: add capture move and stop
        moves.push({ from: { row, col }, to: { row: targetRow, col: targetCol } });
        break;
      } else {
        // Friendly piece: stop without adding
        break;
      }

      n++;
    }
  }

  return moves;
}