// bloom-deps:
import { BoardState, Position, Move } from '../types';
import { getCell } from '../board/cellAccess';
import { isOnBoard } from '../validation/isOnBoard';

export function generateCannonMoves(board: BoardState, pos: Position): Move[] {
  const piece = getCell(board, pos);
  if (piece === null || piece.type !== 'cannon') {
    return [];
  }

  const moves: Move[] = [];
  const directions: Array<{ dRow: number; dCol: number }> = [
    { dRow: 1, dCol: 0 },
    { dRow: -1, dCol: 0 },
    { dRow: 0, dCol: 1 },
    { dRow: 0, dCol: -1 },
  ];

  for (const { dRow, dCol } of directions) {
    let screenFound = false;
    let step = 1;

    while (true) {
      const targetPos: Position = {
        row: pos.row + dRow * step,
        col: pos.col + dCol * step,
      };

      if (!isOnBoard(targetPos)) {
        break;
      }

      const targetPiece = getCell(board, targetPos);

      if (!screenFound) {
        // Phase 1: before screen
        if (targetPiece === null) {
          moves.push({
            from: { row: pos.row, col: pos.col },
            to: { row: targetPos.row, col: targetPos.col },
            captured: undefined,
          });
        } else {
          // This piece is the screen; enter Phase 2
          screenFound = true;
        }
      } else {
        // Phase 2: after screen found
        if (targetPiece === null) {
          // Skip empty squares
        } else if (targetPiece.color !== piece.color) {
          // Opponent piece: capture and stop ray
          moves.push({
            from: { row: pos.row, col: pos.col },
            to: { row: targetPos.row, col: targetPos.col },
            captured: targetPiece,
          });
          break;
        } else {
          // Same color piece: stop ray without adding
          break;
        }
      }

      step++;
    }
  }

  return moves;
}