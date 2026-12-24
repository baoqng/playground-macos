// bloom-deps:
import { Piece, Color, Move } from '../types';

export function getAdvisorMoves(board: (Piece | null)[][], row: number, col: number, color: Color): Move[] {
  // Check bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Check piece exists and is an advisor of the given color
  const piece = board[row][col];
  if (piece === null || piece.type !== 'advisor' || piece.color !== color) {
    return [];
  }

  // Define palace bounds
  const palaceRows = color === 'red' ? [7, 8, 9] : [0, 1, 2];
  const palaceCols = [3, 4, 5];

  const inPalace = (r: number, c: number): boolean => {
    return palaceRows.includes(r) && palaceCols.includes(c);
  };

  // Diagonal offsets
  const offsets = [
    [-1, -1],
    [-1, +1],
    [+1, -1],
    [+1, +1],
  ];

  const moves: Move[] = [];

  for (const [dr, dc] of offsets) {
    const tR = row + dr;
    const tC = col + dc;

    if (!inPalace(tR, tC)) {
      continue;
    }

    const target = board[tR][tC];
    if (target === null || target.color !== color) {
      moves.push({
        from: { row, col },
        to: { row: tR, col: tC },
      });
    }
  }

  return moves;
}