// bloom-deps:
import { Board, Position, Move } from '../types';

export function getElephantMoves(board: Board, pos: Position): Move[] {
  const { row: R, col: C } = pos;

  // Validate pos bounds
  if (R < 0 || R > 9 || C < 0 || C > 8) {
    return [];
  }

  // Validate piece at pos
  const piece = board[R][C];
  if (piece === null || piece === undefined) {
    return [];
  }
  if (piece.type !== 'elephant') {
    return [];
  }

  const moves: Move[] = [];
  const deltas: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

  for (const [dR, dC] of deltas) {
    const eyeR = R + dR;
    const eyeC = C + dC;
    const tR = R + 2 * dR;
    const tC = C + 2 * dC;

    // Step 1: Check eye bounds
    if (eyeR < 0 || eyeR > 9 || eyeC < 0 || eyeC > 8) {
      continue;
    }

    // Step 2: Check eye occupancy (must be exactly null)
    if (board[eyeR][eyeC] !== null) {
      continue;
    }

    // Step 3: Check target bounds
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    // Step 4: River constraint
    if (piece.color === 'red') {
      if (tR < 5 || tR > 9) {
        continue;
      }
    } else {
      // black
      if (tR < 0 || tR > 4) {
        continue;
      }
    }

    // Step 5: Target occupancy
    const target = board[tR][tC];
    if (target !== null && target.color === piece.color) {
      continue;
    }

    moves.push({
      from: { row: R, col: C },
      to: { row: tR, col: tC },
    });
  }

  return moves;
}