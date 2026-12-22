// bloom-deps:
import { Board, Position } from '../types';

export function getChariotMoves(board: Board, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'Chariot') {
    return [];
  }

  const color = piece.color;
  const results: Position[] = [];

  const directions = [
    { dRow: -1, dCol: 0 },
    { dRow: 1, dCol: 0 },
    { dRow: 0, dCol: -1 },
    { dRow: 0, dCol: 1 },
  ];

  for (const { dRow, dCol } of directions) {
    let n = 1;
    while (true) {
      const targetRow = pos.row + dRow * n;
      const targetCol = pos.col + dCol * n;

      if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
        break;
      }

      const targetPiece = board[targetRow][targetCol];

      if (targetPiece === null) {
        results.push({ row: targetRow, col: targetCol });
        n++;
      } else if (targetPiece.color !== color) {
        results.push({ row: targetRow, col: targetCol });
        break;
      } else {
        break;
      }
    }
  }

  return results;
}