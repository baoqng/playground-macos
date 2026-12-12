// bloom-deps:
import { BoardState, Position, Move } from '../types';
import { getCell } from '../board/cellAccess';
import { isOnBoard } from '../validation/isOnBoard';

export function generateSoldierMoves(board: BoardState, pos: Position): Move[] {
  const piece = getCell(board, pos);

  if (piece === null || piece.type !== 'soldier') {
    return [];
  }

  const moves: Move[] = [];
  const { row, col } = pos;
  const color = piece.color;

  const candidatePositions: Position[] = [];

  if (color === 'red') {
    // Forward for red is increasing row
    candidatePositions.push({ row: row + 1, col });

    // Sideways only if crossed river (row >= 5)
    if (row >= 5) {
      candidatePositions.push({ row, col: col - 1 });
      candidatePositions.push({ row, col: col + 1 });
    }
  } else {
    // Forward for black is decreasing row
    candidatePositions.push({ row: row - 1, col });

    // Sideways only if crossed river (row <= 4)
    if (row <= 4) {
      candidatePositions.push({ row, col: col - 1 });
      candidatePositions.push({ row, col: col + 1 });
    }
  }

  for (const target of candidatePositions) {
    if (!isOnBoard(target)) {
      continue;
    }

    const targetPiece = getCell(board, target);

    // Skip if occupied by same color
    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    const move: Move = {
      from: { row, col },
      to: { row: target.row, col: target.col },
    };

    if (targetPiece !== null && targetPiece.color !== color) {
      move.captured = targetPiece;
    }

    moves.push(move);
  }

  return moves;
}