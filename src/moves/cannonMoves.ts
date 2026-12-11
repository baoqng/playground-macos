// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getCannonMoves(board: Board, pos: Position, color: Color): Move[] {
  try {
    if (board == null || board === undefined) {
      return [];
    }

    const { row: R, col: C } = pos;

    if (R < 0 || R > 9 || C < 0 || C > 8) {
      return [];
    }

    const moves: Move[] = [];

    const directions: Array<{ dRow: number; dCol: number }> = [
      { dRow: -1, dCol: 0 }, // Up
      { dRow: 1, dCol: 0 },  // Down
      { dRow: 0, dCol: -1 }, // Left
      { dRow: 0, dCol: 1 },  // Right
    ];

    for (const { dRow, dCol } of directions) {
      try {
        let foundScreen = false;
        let n = 1;

        // Phase 1: before screen
        while (true) {
          const newRow = R + dRow * n;
          const newCol = C + dCol * n;

          // Check bounds
          if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
            break;
          }

          let cell: (typeof board)[0][0] | undefined;
          try {
            cell = board[newRow] != null ? board[newRow][newCol] : undefined;
          } catch (cellErr) {
            break;
          }

          if (cell === undefined) {
            // Out of bounds in board array
            break;
          }

          if (cell === null) {
            // Empty cell: non-capturing move
            moves.push({
              from: { row: R, col: C },
              to: { row: newRow, col: newCol },
              captured: undefined,
            });
            n++;
          } else {
            // Occupied: this is the screen
            foundScreen = true;
            n++;
            break;
          }
        }

        if (!foundScreen) {
          continue;
        }

        // Phase 2: after screen
        while (true) {
          const newRow = R + dRow * n;
          const newCol = C + dCol * n;

          // Check bounds
          if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
            break;
          }

          let cell: (typeof board)[0][0] | undefined;
          try {
            cell = board[newRow] != null ? board[newRow][newCol] : undefined;
          } catch (cellErr) {
            break;
          }

          if (cell === undefined) {
            break;
          }

          if (cell === null) {
            // Empty cell after screen: skip
            n++;
            continue;
          }

          // Occupied cell after screen
          if (cell.color !== color) {
            // Opponent piece: capture
            moves.push({
              from: { row: R, col: C },
              to: { row: newRow, col: newCol },
              captured: cell,
            });
          }
          // Same color or opponent: stop this direction
          break;
        }
      } catch (dirErr) {
        // Continue with next direction if one direction fails
        continue;
      }
    }

    return moves;
  } catch (err) {
    return [];
  }
}