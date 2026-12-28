// bloom-deps:
import { Board, Position, Move } from '../types';

export function getAdvisorMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (!piece || piece.type !== 'advisor') {
    return [];
  }

  const color = piece.color;
  const deltas: [number, number][] = [[-1, -1], [-1, +1], [+1, -1], [+1, +1]];
  const moves: Move[] = [];

  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  for (const [dR, dC] of deltas) {
    const targetRow = pos.row + dR;
    const targetCol = pos.col + dC;

    if (
      targetRow < palaceRowMin ||
      targetRow > palaceRowMax ||
      targetCol < palaceColMin ||
      targetCol > palaceColMax
    ) {
      continue;
    }

    const targetPiece = board[targetRow][targetCol];

    if (targetPiece === null || targetPiece.color !== color) {
      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: targetRow, col: targetCol },
      });
    }
  }

  return moves;
}