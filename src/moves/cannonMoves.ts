// bloom-deps:
import { Board, Position, Move } from '../types';

export function getCannonMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'cannon') {
    return [];
  }

  const moves: Move[] = [];
  const cannonColor = piece.color;

  const directions = [
    { dRow: -1, dCol: 0 },
    { dRow: 1, dCol: 0 },
    { dRow: 0, dCol: -1 },
    { dRow: 0, dCol: 1 },
  ];

  for (const { dRow, dCol } of directions) {
    let screenFound = false;
    let r = pos.row + dRow;
    let c = pos.col + dCol;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const target = board[r][c];

      if (!screenFound) {
        // Phase 1: no screen found yet
        if (target === null) {
          // Empty square: add as non-capture move
          moves.push({ from: { row: pos.row, col: pos.col }, to: { row: r, col: c } });
        } else {
          // Any piece: becomes the screen, do NOT add this square
          screenFound = true;
        }
      } else {
        // Phase 2: screen already found
        if (target === null) {
          // Empty square: skip
        } else if (target.color !== cannonColor) {
          // Opponent piece: capture and stop
          moves.push({ from: { row: pos.row, col: pos.col }, to: { row: r, col: c } });
          break;
        } else {
          // Friendly piece: stop without adding
          break;
        }
      }

      r += dRow;
      c += dCol;
    }
  }

  return moves;
}