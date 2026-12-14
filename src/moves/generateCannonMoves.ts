// bloom-deps:
import { Board, Position, Move, Cell, Piece } from '../types';
import { getCell, isInBounds } from '../board/cellUtils';

export function generateCannonMoves(board: Board, pos: Position): Move[] {
  if (!isInBounds(pos)) {
    return [];
  }

  const piece = getCell(board, pos);
  if (piece === null) {
    return [];
  }

  const moves: Move[] = [];

  const directions: Array<{ dRow: number; dCol: number }> = [
    { dRow: -1, dCol: 0 }, // up
    { dRow: 1, dCol: 0 },  // down
    { dRow: 0, dCol: -1 }, // left
    { dRow: 0, dCol: 1 },  // right
  ];

  for (const { dRow, dCol } of directions) {
    let screenFound = false;

    for (let n = 1; ; n++) {
      const targetPos: Position = {
        row: pos.row + dRow * n,
        col: pos.col + dCol * n,
      };

      if (!isInBounds(targetPos)) {
        break;
      }

      const cell: Cell = getCell(board, targetPos);

      if (!screenFound) {
        // Phase 1: non-capture sliding
        if (cell === null) {
          moves.push({
            from: { row: pos.row, col: pos.col },
            to: { row: targetPos.row, col: targetPos.col },
            captured: null,
          });
        } else {
          // Hit a piece — it becomes the screen
          screenFound = true;
        }
      } else {
        // Phase 2: looking for capture past the screen
        if (cell === null) {
          // Empty cell past screen — skip
          continue;
        } else {
          // Occupied cell past screen
          const targetPiece = cell as Piece;
          if (targetPiece.color !== piece.color) {
            // Enemy piece — capture
            moves.push({
              from: { row: pos.row, col: pos.col },
              to: { row: targetPos.row, col: targetPos.col },
              captured: targetPiece,
            });
          }
          // Whether enemy or friendly, stop phase 2
          break;
        }
      }
    }
  }

  return moves;
}