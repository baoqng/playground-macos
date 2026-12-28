// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getSoldierMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Validate bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece at position
  const piece = board[row][col];
  if (!piece || piece.type !== 'soldier' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  // Determine if soldier has crossed the river
  // Red moves forward by decreasing row (toward row 0)
  // Red has crossed the river if pos.row <= 4
  // Black moves forward by increasing row (toward row 9)
  // Black has crossed the river if pos.row >= 5

  const isRed = color === 'red';
  const hasCrossedRiver = isRed ? row <= 4 : row >= 5;

  // Forward move
  const forwardRow = isRed ? row - 1 : row + 1;
  const forwardCol = col;

  if (forwardRow >= 0 && forwardRow <= 9 && forwardCol >= 0 && forwardCol <= 8) {
    const dest = board[forwardRow][forwardCol];
    if (!dest || dest.color !== color) {
      moves.push({ from: { row, col }, to: { row: forwardRow, col: forwardCol } });
    }
  }

  // Lateral moves — only after crossing the river
  if (hasCrossedRiver) {
    const lateralMoves = [
      { row, col: col - 1 },
      { row, col: col + 1 },
    ];

    for (const target of lateralMoves) {
      if (target.row >= 0 && target.row <= 9 && target.col >= 0 && target.col <= 8) {
        const dest = board[target.row][target.col];
        if (!dest || dest.color !== color) {
          moves.push({ from: { row, col }, to: { row: target.row, col: target.col } });
        }
      }
    }
  }

  return moves;
}