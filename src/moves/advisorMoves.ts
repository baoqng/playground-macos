// bloom-deps:
import { Board, Position, Color, Move, isOnBoard, isInPalace } from '../types';

export function getAdvisorMoves(board: Board, pos: Position, color: Color): Move[] {
  // Validate preconditions gracefully
  if (!isOnBoard(pos)) return [];
  const piece = board[pos.row][pos.col];
  if (piece === null) return [];
  if (piece.type !== 'advisor') return [];
  if (piece.color !== color) return [];

  const directions = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc } of directions) {
    const toRow = pos.row + dr;
    const toCol = pos.col + dc;
    const to: Position = { row: toRow, col: toCol };

    if (!isOnBoard(to)) continue;
    if (!isInPalace(to, color)) continue;

    const target = board[toRow][toCol];
    if (target !== null && target.color === color) continue;

    moves.push({ from: { row: pos.row, col: pos.col }, to });
  }

  // Sort ascending by row, then by col
  moves.sort((a, b) => {
    if (a.to.row !== b.to.row) return a.to.row - b.to.row;
    return a.to.col - b.to.col;
  });

  return moves;
}