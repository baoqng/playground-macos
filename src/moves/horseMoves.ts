// bloom-deps:
import { Board, Position, Color, Move, Piece } from '../types';

export function getHorseMoves(board: Board, pos: Position, color: Color): Move[] {
  try {
    if (board == null || board === undefined) {
      return [];
    }

    const { row: R, col: C } = pos;

    if (R < 0 || R > 9 || C < 0 || C > 8) {
      return [];
    }

    const moves: Move[] = [];

    // Define the four orthogonal directions and their corresponding diagonal destinations
    // Each entry: [hobbleRowDelta, hobbleColDelta, [[destRowDelta, destColDelta], [destRowDelta2, destColDelta2]]]
    const directions: Array<{
      hobble: [number, number];
      destinations: Array<[number, number]>;
    }> = [
      {
        // Orthogonal step up: [R-1][C], then diagonally to [R-2][C-1] and [R-2][C+1]
        hobble: [-1, 0],
        destinations: [[-2, -1], [-2, 1]],
      },
      {
        // Orthogonal step down: [R+1][C], then diagonally to [R+2][C-1] and [R+2][C+1]
        hobble: [1, 0],
        destinations: [[2, -1], [2, 1]],
      },
      {
        // Orthogonal step left: [R][C-1], then diagonally to [R-1][C-2] and [R+1][C-2]
        hobble: [0, -1],
        destinations: [[-1, -2], [1, -2]],
      },
      {
        // Orthogonal step right: [R][C+1], then diagonally to [R-1][C+2] and [R+1][C+2]
        hobble: [0, 1],
        destinations: [[-1, 2], [1, 2]],
      },
    ];

    for (const direction of directions) {
      try {
        const [hobbleDR, hobbleDC] = direction.hobble;
        const hobbleRow = R + hobbleDR;
        const hobbleCol = C + hobbleDC;

        // Check if hobble point is within bounds
        if (hobbleRow < 0 || hobbleRow > 9 || hobbleCol < 0 || hobbleCol > 8) {
          continue;
        }

        // Check if hobble point is occupied (blocked)
        const hobblePiece = board[hobbleRow][hobbleCol];
        if (hobblePiece !== null && hobblePiece !== undefined) {
          // Blocked — skip both destinations from this direction
          continue;
        }

        // Try each destination
        for (const [destDR, destDC] of direction.destinations) {
          try {
            const destRow = R + destDR;
            const destCol = C + destDC;

            // Check if destination is within bounds
            if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) {
              continue;
            }

            const destPiece: Piece | null = board[destRow][destCol];

            // Cannot move to a square occupied by same color
            if (destPiece !== null && destPiece !== undefined && destPiece.color === color) {
              continue;
            }

            const move: Move = {
              from: { row: R, col: C },
              to: { row: destRow, col: destCol },
            };

            if (destPiece !== null && destPiece !== undefined) {
              move.captured = destPiece;
            }

            moves.push(move);
          } catch (destError) {
            console.error('Error processing horse destination:', destError);
          }
        }
      } catch (dirError) {
        console.error('Error processing horse direction:', dirError);
      }
    }

    return moves;
  } catch (error) {
    console.error('Error in getHorseMoves:', error);
    return [];
  }
}