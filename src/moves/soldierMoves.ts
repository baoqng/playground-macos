// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { getCell } from '../boardUtils';
import { isInBounds } from '../validation/positionChecks';

export function generateSoldierMoves(board: Board, pos: Position, color: Color): Move[] {
  try {
    if (!isInBounds(pos)) {
      return [];
    }

    let cell: ReturnType<typeof getCell>;
    try {
      cell = getCell(board, pos);
    } catch (err) {
      console.error('generateSoldierMoves: error calling getCell for pos', pos, err);
      return [];
    }

    if (cell === null || cell === undefined) {
      return [];
    }

    if (cell.type !== 'soldier' || cell.color !== color) {
      return [];
    }

    const candidates: Position[] = [];

    if (color === 'red') {
      // Red soldier: forward means row increases
      // Before crossing river: pos.row <= 5, only forward
      // After crossing river: pos.row >= 6, forward + lateral
      const forwardDest: Position = { row: pos.row + 1, col: pos.col };
      candidates.push(forwardDest);

      if (pos.row >= 6) {
        // Crossed the river — add lateral moves
        candidates.push({ row: pos.row, col: pos.col + 1 });
        candidates.push({ row: pos.row, col: pos.col - 1 });
      }
    } else {
      // Black soldier: forward means row decreases
      // Before crossing river: pos.row >= 6, only forward
      // After crossing river: pos.row <= 5, forward + lateral
      const forwardDest: Position = { row: pos.row - 1, col: pos.col };
      candidates.push(forwardDest);

      if (pos.row <= 5) {
        // Crossed the river — add lateral moves
        candidates.push({ row: pos.row, col: pos.col + 1 });
        candidates.push({ row: pos.row, col: pos.col - 1 });
      }
    }

    const moves: Move[] = [];

    for (const dest of candidates) {
      if (!isInBounds(dest)) {
        continue;
      }

      let destCell: ReturnType<typeof getCell>;
      try {
        destCell = getCell(board, dest);
      } catch (err) {
        console.error('generateSoldierMoves: error calling getCell for dest', dest, err);
        continue;
      }

      if (destCell === null || destCell === undefined) {
        // Empty cell — valid move, no capture
        const move: Move = {
          from: { row: pos.row, col: pos.col },
          to: { row: dest.row, col: dest.col },
          captured: undefined,
        };
        moves.push(move);
      } else if (destCell.color !== color) {
        // Enemy piece — valid capture move
        const move: Move = {
          from: { row: pos.row, col: pos.col },
          to: { row: dest.row, col: dest.col },
          captured: destCell,
        };
        moves.push(move);
      }
      // Friendly piece — skip
    }

    return moves;
  } catch (err) {
    console.error('generateSoldierMoves: unexpected error', err);
    return [];
  }
}