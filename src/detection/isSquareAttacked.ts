// bloom-deps:
import { Board, Position, Color } from '../types';
import { getPseudoLegalMoves } from '../moves/pseudoLegalMoves';

function isInBounds(pos: Position): boolean {
  return pos.row >= 0 && pos.row <= 9 && pos.col >= 0 && pos.col <= 8;
}

function checkCannonAttacks(
  board: Board,
  cannonRow: number,
  cannonCol: number,
  target: Position,
  byColor: Color
): boolean {
  const directions = [
    { dr: 0, dc: 1 },
    { dr: 0, dc: -1 },
    { dr: 1, dc: 0 },
    { dr: -1, dc: 0 },
  ];

  for (const { dr, dc } of directions) {
    let r = cannonRow + dr;
    let c = cannonCol + dc;
    let piecesEncountered = 0;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const cell = board[r][c];

      if (r === target.row && c === target.col) {
        if (piecesEncountered === 0) {
          // Non-capture: target must be empty (cannon slides to empty square)
          // But per contract, non-capture means all cells between cannon and target are null
          // We've been counting pieces; if 0, we can slide there
          return true;
        } else if (piecesEncountered === 1) {
          // Capture: exactly one piece between cannon and target (the platform)
          // Target must be occupied by opposing color
          if (cell !== null && cell.color !== byColor) {
            return true;
          }
        }
        break;
      }

      if (cell !== null) {
        piecesEncountered++;
        if (piecesEncountered > 1) {
          break;
        }
      }

      r += dr;
      c += dc;
    }
  }

  return false;
}

export function isSquareAttacked(
  board: Board,
  target: Position,
  byColor: Color
): boolean {
  if (!isInBounds(target)) {
    return false;
  }

  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const piece = board[row][col];
      if (piece === null || piece.color !== byColor) {
        continue;
      }

      if (piece.type === 'cannon') {
        if (checkCannonAttacks(board, row, col, target, byColor)) {
          return true;
        }
      } else {
        const moves = getPseudoLegalMoves(board, { row, col });
        for (const move of moves) {
          if (move.to.row === target.row && move.to.col === target.col) {
            return true;
          }
        }
      }
    }
  }

  return false;
}