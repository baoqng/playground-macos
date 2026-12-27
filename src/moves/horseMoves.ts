// bloom-deps:
import { Move, Position, Piece } from '../types';

export function getHorseMoves(board: (Piece | null)[][], pos: Position): Move[] {
  const { row: R, col: C } = pos;

  // Validate pos bounds
  if (R < 0 || R > 9 || C < 0 || C > 8) {
    return [];
  }

  // Validate piece at pos
  const piece = board[R][C];
  if (!piece || piece.type !== 'horse') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  // Each direction: [orthogonal step, then two diagonal destinations]
  // Format: { blockRow, blockCol, destinations: [[dr1, dc1], [dr2, dc2]] }
  const directions = [
    // Up
    {
      blockRow: R - 1,
      blockCol: C,
      destinations: [
        [R - 2, C - 1],
        [R - 2, C + 1],
      ],
    },
    // Down
    {
      blockRow: R + 1,
      blockCol: C,
      destinations: [
        [R + 2, C - 1],
        [R + 2, C + 1],
      ],
    },
    // Left
    {
      blockRow: R,
      blockCol: C - 1,
      destinations: [
        [R - 1, C - 2],
        [R + 1, C - 2],
      ],
    },
    // Right
    {
      blockRow: R,
      blockCol: C + 1,
      destinations: [
        [R - 1, C + 2],
        [R + 1, C + 2],
      ],
    },
  ];

  for (const dir of directions) {
    const { blockRow, blockCol, destinations } = dir;

    // Check if blocking square is in bounds
    if (blockRow < 0 || blockRow > 9 || blockCol < 0 || blockCol > 8) {
      continue;
    }

    // Check if blocking square is occupied
    if (board[blockRow][blockCol] !== null) {
      continue;
    }

    // Check each destination
    for (const [targetRow, targetCol] of destinations) {
      // Bounds check for destination
      if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
        continue;
      }

      const targetPiece = board[targetRow][targetCol];

      // If friendly piece occupies target, skip
      if (targetPiece !== null && targetPiece.color === color) {
        continue;
      }

      moves.push({
        from: { row: R, col: C },
        to: { row: targetRow, col: targetCol },
      });
    }
  }

  return moves;
}