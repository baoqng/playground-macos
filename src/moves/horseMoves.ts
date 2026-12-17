// bloom-deps:
import { BoardType, Position, Color, Move } from '../types';

export function getHorseMoves(board: BoardType, pos: Position, color: Color): Move[] {
  if (pos == null) return [];
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) return [];

  const piece = board[pos.row][pos.col];
  if (piece == null) return [];
  if (piece.type !== 'horse') return [];

  const { row, col } = pos;

  const candidates: Array<{ toRow: number; toCol: number; blockRow: number; blockCol: number }> = [
    { toRow: row - 2, toCol: col - 1, blockRow: row - 1, blockCol: col },
    { toRow: row - 2, toCol: col + 1, blockRow: row - 1, blockCol: col },
    { toRow: row + 2, toCol: col - 1, blockRow: row + 1, blockCol: col },
    { toRow: row + 2, toCol: col + 1, blockRow: row + 1, blockCol: col },
    { toRow: row - 1, toCol: col - 2, blockRow: row, blockCol: col - 1 },
    { toRow: row + 1, toCol: col - 2, blockRow: row, blockCol: col - 1 },
    { toRow: row - 1, toCol: col + 2, blockRow: row, blockCol: col + 1 },
    { toRow: row + 1, toCol: col + 2, blockRow: row, blockCol: col + 1 },
  ];

  const moves: Move[] = [];

  for (const { toRow, toCol, blockRow, blockCol } of candidates) {
    if (toRow < 0 || toRow > 9 || toCol < 0 || toCol > 8) continue;

    const blockingPiece = board[blockRow][blockCol];
    if (blockingPiece !== null) continue;

    const destPiece = board[toRow][toCol];
    if (destPiece !== null && destPiece.color === color) continue;

    moves.push({ from: { row: pos.row, col: pos.col }, to: { row: toRow, col: toCol } });
  }

  return moves;
}