// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getCannonMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Validate position bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece at position
  const piece = board[row][col];
  if (!piece || piece.type !== 'cannon' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  const directions = [
    { dRow: -1, dCol: 0 }, // up
    { dRow: 1, dCol: 0 },  // down
    { dRow: 0, dCol: -1 }, // left
    { dRow: 0, dCol: 1 },  // right
  ];

  for (const { dRow, dCol } of directions) {
    let r = row + dRow;
    let c = col + dCol;
    let screenFound = false;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const cell = board[r][c];

      if (!screenFound) {
        // Phase 1: non-capture movement
        if (cell === null) {
          moves.push({ from: { row, col }, to: { row: r, col: c } });
        } else {
          // Found the screen piece
          screenFound = true;
        }
      } else {
        // Phase 2: capture after screen
        if (cell !== null) {
          if (cell.color !== color) {
            // Opponent piece: capture and stop
            moves.push({ from: { row, col }, to: { row: r, col: c } });
          }
          // Own piece or opponent piece: stop ray
          break;
        }
        // null cell: skip and continue
      }

      r += dRow;
      c += dCol;
    }
  }

  return moves;
}