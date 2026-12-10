import { Board, Position, Move } from '../types';

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

export function getPawnMoves(board: Board, pos: Position, enPassantTarget: Position | null): Move[] {
  try {
    if (!isInBounds(pos.row, pos.col)) {
      return [];
    }

    const piece = board[pos.row][pos.col];

    if (piece === null || piece === undefined) {
      return [];
    }

    if (piece.type !== 'pawn') {
      return [];
    }

    const color = piece.color;
    const direction = color === 'white' ? -1 : 1;
    const moves: Move[] = [];

    // Single push
    const singlePushRow = pos.row + direction;
    const singlePushCol = pos.col;

    if (isInBounds(singlePushRow, singlePushCol)) {
      const targetSquare = board[singlePushRow][singlePushCol];
      if (targetSquare === null) {
        const isPromotion = (color === 'white' && singlePushRow === 0) || (color === 'black' && singlePushRow === 7);
        const move: Move = {
          from: { row: pos.row, col: pos.col },
          to: { row: singlePushRow, col: singlePushCol }
        };
        if (isPromotion) {
          move.isPromotion = true;
        }
        moves.push(move);

        // Double push (only if single push square is empty)
        const isStartingRow = (color === 'white' && pos.row === 6) || (color === 'black' && pos.row === 1);
        if (isStartingRow) {
          const doublePushRow = pos.row + 2 * direction;
          const doublePushCol = pos.col;
          if (isInBounds(doublePushRow, doublePushCol)) {
            const doublePushSquare = board[doublePushRow][doublePushCol];
            if (doublePushSquare === null) {
              const doublePushMove: Move = {
                from: { row: pos.row, col: pos.col },
                to: { row: doublePushRow, col: doublePushCol }
              };
              moves.push(doublePushMove);
            }
          }
        }
      }
    }

    // Diagonal captures and en passant
    const dCols = [-1, 1];
    for (const dCol of dCols) {
      try {
        const captureRow = pos.row + direction;
        const captureCol = pos.col + dCol;

        if (!isInBounds(captureRow, captureCol)) {
          continue;
        }

        const captureSquare = board[captureRow][captureCol];

        // Regular diagonal capture
        if (captureSquare !== null && captureSquare !== undefined && captureSquare.color !== color) {
          const isPromotion = (color === 'white' && captureRow === 0) || (color === 'black' && captureRow === 7);
          const move: Move = {
            from: { row: pos.row, col: pos.col },
            to: { row: captureRow, col: captureCol }
          };
          if (isPromotion) {
            move.isPromotion = true;
          }
          moves.push(move);
        }

        // En passant
        if (enPassantTarget !== null && enPassantTarget !== undefined) {
          if (captureRow === enPassantTarget.row && captureCol === enPassantTarget.col) {
            const isPromotion = (color === 'white' && captureRow === 0) || (color === 'black' && captureRow === 7);
            const enPassantMove: Move = {
              from: { row: pos.row, col: pos.col },
              to: { row: captureRow, col: captureCol },
              isEnPassant: true
            };
            if (isPromotion) {
              enPassantMove.isPromotion = true;
            }
            moves.push(enPassantMove);
          }
        }
      } catch (captureError) {
        console.error(`Error processing diagonal capture for dCol=${dCol}:`, captureError);
      }
    }

    return moves;
  } catch (error) {
    console.error('Error in getPawnMoves:', error);
    return [];
  }
}