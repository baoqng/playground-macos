// bloom-deps:
import { Board, Position, Color } from './types';
import { getRawMoves } from './moves/getRawMoves';

export function isPositionUnderAttack(board: Board, pos: Position, attackerColor: Color): boolean {
  try {
    for (let r = 0; r <= 9; r++) {
      for (let c = 0; c <= 8; c++) {
        try {
          const piece = board[r][c];
          if (piece !== null && piece !== undefined && piece.color === attackerColor) {
            let rawMoves: Position[];
            try {
              rawMoves = getRawMoves(board, { row: r, col: c });
            } catch (moveErr) {
              rawMoves = [];
            }
            for (const move of rawMoves) {
              if (move.row === pos.row && move.col === pos.col) {
                return true;
              }
            }
          }
        } catch (cellErr) {
          // skip this cell on error
        }
      }
    }
    return false;
  } catch (err) {
    return false;
  }
}