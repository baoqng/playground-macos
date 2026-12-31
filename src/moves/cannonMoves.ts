// bloom-deps:
import { Board, Position, Move } from '../types';

export function getCannonMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'cannon') {
    return [];
  }

  const moves: Move[] = [];
  const color = piece.color;

  const directions: Array<{ rowDelta: number; colDelta: number; limit: number }> = [
    { rowDelta: -1, colDelta: 0, limit: pos.row },
    { rowDelta: 1, colDelta: 0, limit: 9 - pos.row },
    { rowDelta: 0, colDelta: -1, limit: pos.col },
    { rowDelta: 0, colDelta: 1, limit: 8 - pos.col },
  ];

  for (const { rowDelta, colDelta, limit } of directions) {
    let screenFound = false;

    for (let n = 1; n <= limit; n++) {
      const targetRow = pos.row + rowDelta * n;
      const targetCol = pos.col + colDelta * n;
      const targetCell = board[targetRow][targetCol];

      if (!screenFound) {
        // Phase 1: before screen
        if (targetCell === null) {
          // Empty square: add as non-capture move
          moves.push({ from: pos, to: { row: targetRow, col: targetCol } });
        } else {
          // Occupied: this is the screen, do not add as move
          screenFound = true;
        }
      } else {
        // Phase 2: after screen
        if (targetCell === null) {
          // Empty: skip
          continue;
        } else if (targetCell.color !== color) {
          // Enemy: capture and stop
          moves.push({ from: pos, to: { row: targetRow, col: targetCol } });
          break;
        } else {
          // Friendly: stop without adding
          break;
        }
      }
    }
  }

  return moves;
}