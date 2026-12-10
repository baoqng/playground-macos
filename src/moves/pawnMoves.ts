// bloom-deps:
import { Board, Square, Move } from '../types';

function inBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

export function getPawnMoves(board: Board, from: Square, enPassantTarget: Square | null): Move[] {
  try {
    const moves: Move[] = [];
    const R = from.row;
    const C = from.col;

    const piece = board[R][C];
    if (piece === null || piece === undefined) {
      return [];
    }
    if (piece.type !== 'pawn') {
      return [];
    }

    const color = piece.color;

    if (color === 'white') {
      // Single forward
      if (inBounds(R - 1, C) && board[R - 1][C] === null) {
        moves.push({
          from,
          to: { row: R - 1, col: C },
          isEnPassant: false,
          isCastling: false,
          isPromotion: R - 1 === 0,
          capturedPiece: null,
        });

        // Double forward (only if single forward is clear)
        if (R === 6 && board[R - 2][C] === null) {
          moves.push({
            from,
            to: { row: R - 2, col: C },
            isEnPassant: false,
            isCastling: false,
            isPromotion: false,
            capturedPiece: null,
          });
        }
      }

      // Diagonal captures
      for (const dc of [-1, 1]) {
        const targetRow = R - 1;
        const targetCol = C + dc;
        if (inBounds(targetRow, targetCol)) {
          const targetPiece = board[targetRow][targetCol];
          if (targetPiece !== null && targetPiece !== undefined && targetPiece.color === 'black') {
            moves.push({
              from,
              to: { row: targetRow, col: targetCol },
              isEnPassant: false,
              isCastling: false,
              isPromotion: targetRow === 0,
              capturedPiece: targetPiece,
            });
          }
        }
      }

      // En passant
      for (const dc of [-1, 1]) {
        const targetRow = R - 1;
        const targetCol = C + dc;
        if (
          enPassantTarget !== null &&
          enPassantTarget !== undefined &&
          enPassantTarget.row === targetRow &&
          enPassantTarget.col === targetCol
        ) {
          const capturedPiece = inBounds(R, C + dc) ? board[R][C + dc] : null;
          moves.push({
            from,
            to: { row: targetRow, col: targetCol },
            isEnPassant: true,
            isCastling: false,
            isPromotion: false,
            capturedPiece: capturedPiece,
          });
        }
      }
    } else {
      // Black pawn
      // Single forward
      if (inBounds(R + 1, C) && board[R + 1][C] === null) {
        moves.push({
          from,
          to: { row: R + 1, col: C },
          isEnPassant: false,
          isCastling: false,
          isPromotion: R + 1 === 7,
          capturedPiece: null,
        });

        // Double forward (only if single forward is clear)
        if (R === 1 && board[R + 2][C] === null) {
          moves.push({
            from,
            to: { row: R + 2, col: C },
            isEnPassant: false,
            isCastling: false,
            isPromotion: false,
            capturedPiece: null,
          });
        }
      }

      // Diagonal captures
      for (const dc of [-1, 1]) {
        const targetRow = R + 1;
        const targetCol = C + dc;
        if (inBounds(targetRow, targetCol)) {
          const targetPiece = board[targetRow][targetCol];
          if (targetPiece !== null && targetPiece !== undefined && targetPiece.color === 'white') {
            moves.push({
              from,
              to: { row: targetRow, col: targetCol },
              isEnPassant: false,
              isCastling: false,
              isPromotion: targetRow === 7,
              capturedPiece: targetPiece,
            });
          }
        }
      }

      // En passant
      for (const dc of [-1, 1]) {
        const targetRow = R + 1;
        const targetCol = C + dc;
        if (
          enPassantTarget !== null &&
          enPassantTarget !== undefined &&
          enPassantTarget.row === targetRow &&
          enPassantTarget.col === targetCol
        ) {
          const capturedPiece = inBounds(R, C + dc) ? board[R][C + dc] : null;
          moves.push({
            from,
            to: { row: targetRow, col: targetCol },
            isEnPassant: true,
            isCastling: false,
            isPromotion: false,
            capturedPiece: capturedPiece,
          });
        }
      }
    }

    return moves;
  } catch (error) {
    throw new Error(`getPawnMoves failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}