// bloom-deps:
import { Board, Position, Color, Move, Piece } from '../types';

export function getSoldierMoves(board: Board, pos: Position, color: Color): Move[] {
  try {
    if (!board || board === null || board === undefined) {
      return [];
    }

    const { row, col } = pos;

    if (row < 0 || row > 9 || col < 0 || col > 8) {
      return [];
    }

    const moves: Move[] = [];

    const candidateDestinations: Position[] = [];

    if (color === 'red') {
      // Forward direction for red is row - 1 (toward row 0)
      const forwardRow = row - 1;
      if (forwardRow >= 0) {
        candidateDestinations.push({ row: forwardRow, col });
      }

      // Crossed the river if R <= 4 (Black's side)
      const crossedRiver = row <= 4;
      if (crossedRiver) {
        // Can move horizontally
        if (col - 1 >= 0) {
          candidateDestinations.push({ row, col: col - 1 });
        }
        if (col + 1 <= 8) {
          candidateDestinations.push({ row, col: col + 1 });
        }
      }
    } else {
      // Black soldier
      // Forward direction for black is row + 1 (toward row 9)
      const forwardRow = row + 1;
      if (forwardRow <= 9) {
        candidateDestinations.push({ row: forwardRow, col });
      }

      // Crossed the river if R >= 5 (Red's side)
      const crossedRiver = row >= 5;
      if (crossedRiver) {
        // Can move horizontally
        if (col - 1 >= 0) {
          candidateDestinations.push({ row, col: col - 1 });
        }
        if (col + 1 <= 8) {
          candidateDestinations.push({ row, col: col + 1 });
        }
      }
    }

    for (const dest of candidateDestinations) {
      try {
        const { row: destRow, col: destCol } = dest;

        if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) {
          continue;
        }

        let destPiece: Piece | null = null;
        try {
          const boardRow = board[destRow];
          if (!boardRow) {
            continue;
          }
          destPiece = boardRow[destCol] ?? null;
        } catch (boardAccessErr) {
          console.error('Error accessing board cell:', boardAccessErr);
          continue;
        }

        // Cannot capture own piece
        if (destPiece !== null && destPiece !== undefined && destPiece.color === color) {
          continue;
        }

        const move: Move = {
          from: { row, col },
          to: { row: destRow, col: destCol },
          captured: destPiece !== null && destPiece !== undefined ? destPiece : undefined,
        };

        moves.push(move);
      } catch (destErr) {
        console.error('Error processing destination:', destErr);
        continue;
      }
    }

    return moves;
  } catch (err) {
    console.error('Error in getSoldierMoves:', err);
    return [];
  }
}