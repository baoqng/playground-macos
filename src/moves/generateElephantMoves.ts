// bloom-deps:
import { BoardState, Position, Move } from '../types';
import { getCell } from '../board/cellAccess';
import { isOnBoard } from '../validation/isOnBoard';

export function generateElephantMoves(board: BoardState, pos: Position): Move[] {
  const piece = getCell(board, pos);

  if (piece === null || piece.type !== 'elephant') {
    return [];
  }

  const color = piece.color;
  const { row, col } = pos;

  const directions: Array<{ dRow: number; dCol: number }> = [
    { dRow: 2, dCol: 2 },
    { dRow: 2, dCol: -2 },
    { dRow: -2, dCol: 2 },
    { dRow: -2, dCol: -2 },
  ];

  const moves: Move[] = [];

  for (const { dRow, dCol } of directions) {
    const targetRow = row + dRow;
    const targetCol = col + dCol;
    const targetPos: Position = { row: targetRow, col: targetCol };

    if (!isOnBoard(targetPos)) {
      continue;
    }

    if (color === 'red' && targetRow > 4) {
      continue;
    }

    if (color === 'black' && targetRow < 5) {
      continue;
    }

    const blockRow = row + dRow / 2;
    const blockCol = col + dCol / 2;
    const blockPos: Position = { row: blockRow, col: blockCol };
    const blockingPiece = getCell(board, blockPos);

    if (blockingPiece !== null) {
      continue;
    }

    const targetPiece = getCell(board, targetPos);

    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    const move: Move = {
      from: { row, col },
      to: { row: targetRow, col: targetCol },
    };

    if (targetPiece !== null) {
      move.captured = targetPiece;
    }

    moves.push(move);
  }

  return moves;
}