// bloom-deps:
import { Board, Position, Move } from '../types';

export function getCannonMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (piece === null) return [];
  if (piece.type !== 'cannon') return [];

  const moves: Move[] = [];
  const directions = [
    { dR: -1, dC: 0 },
    { dR: 1, dC: 0 },
    { dR: 0, dC: -1 },
    { dR: 0, dC: 1 },
  ];

  for (const { dR, dC } of directions) {
    let screenFound = false;

    for (let n = 1; ; n++) {
      const newRow = pos.row + n * dR;
      const newCol = pos.col + n * dC;

      if (newRow < 0 || newRow >= 10 || newCol < 0 || newCol >= 9) {
        break;
      }

      const cell = board[newRow][newCol];

      if (!screenFound) {
        // Phase 1
        if (cell === null) {
          moves.push({ from: pos, to: { row: newRow, col: newCol } });
        } else {
          screenFound = true;
          // Do not add move; enter Phase 2
        }
      } else {
        // Phase 2
        if (cell === null) {
          // Continue without adding move
          continue;
        } else if (cell.color !== piece.color) {
          // Opponent piece: add capture move and stop
          moves.push({ from: pos, to: { row: newRow, col: newCol } });
          break;
        } else {
          // Friendly piece: stop without adding move
          break;
        }
      }
    }
  }

  return moves;
}