// bloom-deps:
import { Board, Color, Move } from '../types';

export function getPawnMoves(
  board: Board,
  row: number,
  col: number,
  color: Color,
  enPassantTarget: { row: number; col: number } | null
): Move[] {
  try {
    // Validate row and col are in bounds
    if (row < 0 || row > 7 || col < 0 || col > 7) {
      return [];
    }

    // Validate piece at position
    const piece = board[row][col];
    if (piece === null || piece === undefined) {
      return [];
    }
    if (piece.type !== 'pawn' || piece.color !== color) {
      return [];
    }

    const moves: Move[] = [];

    const direction = color === 'white' ? -1 : 1;
    const startRow = color === 'white' ? 6 : 1;
    const promotionRow = color === 'white' ? 0 : 7;

    // 1. Single forward move
    try {
      const targetRow = row + direction;
      if (targetRow >= 0 && targetRow <= 7) {
        const targetSquare = board[targetRow][col];
        if (targetSquare === null) {
          const move: Move = {
            fromRow: row,
            fromCol: col,
            toRow: targetRow,
            toCol: col,
          };
          if (targetRow === promotionRow) {
            move.isPromotion = true;
          }
          moves.push(move);

          // 2. Double forward move (only possible if single forward is clear)
          try {
            if (row === startRow) {
              const doubleTargetRow = row + 2 * direction;
              if (doubleTargetRow >= 0 && doubleTargetRow <= 7) {
                const doubleTargetSquare = board[doubleTargetRow][col];
                if (doubleTargetSquare === null) {
                  const doubleMove: Move = {
                    fromRow: row,
                    fromCol: col,
                    toRow: doubleTargetRow,
                    toCol: col,
                  };
                  moves.push(doubleMove);
                }
              }
            }
          } catch (err) {
            // Log error but don't bubble up
            console.error('Error generating double forward pawn move:', err);
          }
        }
      }
    } catch (err) {
      console.error('Error generating single forward pawn move:', err);
    }

    // 3. Diagonal captures
    try {
      const dcolOptions = [-1, 1];
      for (const dcol of dcolOptions) {
        try {
          const captureRow = row + direction;
          const captureCol = col + dcol;
          if (captureRow >= 0 && captureRow <= 7 && captureCol >= 0 && captureCol <= 7) {
            const captureSquare = board[captureRow][captureCol];
            if (captureSquare !== null && captureSquare !== undefined && captureSquare.color !== color) {
              const move: Move = {
                fromRow: row,
                fromCol: col,
                toRow: captureRow,
                toCol: captureCol,
                capturedPiece: captureSquare,
              };
              if (captureRow === promotionRow) {
                move.isPromotion = true;
              }
              moves.push(move);
            }
          }
        } catch (err) {
          console.error('Error generating diagonal capture pawn move:', err);
        }
      }
    } catch (err) {
      console.error('Error generating diagonal capture pawn moves:', err);
    }

    // 4. En passant
    try {
      if (enPassantTarget !== null && enPassantTarget !== undefined) {
        const dcolOptions = [-1, 1];
        for (const dcol of dcolOptions) {
          try {
            const epRow = row + direction;
            const epCol = col + dcol;
            if (
              enPassantTarget.row === epRow &&
              enPassantTarget.col === epCol
            ) {
              // The captured pawn is beside the capturing pawn, at [row][col+dcol]
              const capturedPawnCol = col + dcol;
              if (capturedPawnCol >= 0 && capturedPawnCol <= 7) {
                const capturedPawn = board[row][capturedPawnCol];
                const move: Move = {
                  fromRow: row,
                  fromCol: col,
                  toRow: enPassantTarget.row,
                  toCol: enPassantTarget.col,
                  isEnPassant: true,
                  capturedPiece: capturedPawn,
                };
                moves.push(move);
              }
            }
          } catch (err) {
            console.error('Error generating en passant pawn move:', err);
          }
        }
      }
    } catch (err) {
      console.error('Error generating en passant pawn moves:', err);
    }

    return moves;
  } catch (err) {
    console.error('Error in getPawnMoves:', err);
    return [];
  }
}