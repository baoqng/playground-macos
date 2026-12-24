// bloom-deps:
import { Board, Position, Color } from '../types';
import { getRawMoves } from '../moves/rawMoves';

export function isSquareAttacked(board: Board, targetPos: Position, byColor: Color): boolean {
  // Return false if targetPos is out of bounds
  if (
    targetPos.row < 0 ||
    targetPos.row > 9 ||
    targetPos.col < 0 ||
    targetPos.col > 8
  ) {
    return false;
  }

  const directions: [number, number][] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  for (let R = 0; R <= 9; R++) {
    for (let C = 0; C <= 8; C++) {
      const piece = board[R][C];
      if (piece === null || piece.color !== byColor) {
        continue;
      }

      if (piece.type === 'cannon') {
        // Direct ray scan for cannon
        for (const [dR, dC] of directions) {
          let pieceCount = 0;
          let N = 1;
          while (true) {
            const nr = R + N * dR;
            const nc = C + N * dC;
            if (nr < 0 || nr > 9 || nc < 0 || nc > 8) {
              break;
            }
            if (nr === targetPos.row && nc === targetPos.col) {
              if (pieceCount === 1) {
                return true;
              }
              break;
            }
            if (board[nr][nc] !== null) {
              pieceCount += 1;
              if (pieceCount > 1) {
                break;
              }
            }
            N++;
          }
        }
      } else {
        // Non-cannon pieces: delegate to getRawMoves
        const moves = getRawMoves(board, { row: R, col: C });
        for (const move of moves) {
          if (move.to.row === targetPos.row && move.to.col === targetPos.col) {
            return true;
          }
        }
      }
    }
  }

  return false;
}