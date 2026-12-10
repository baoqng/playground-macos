// bloom-deps:
import { Piece, Color, Move, BoardState } from '../types';
import { isSquareAttacked } from '../detection/isSquareAttacked';

export function getCastlingMoves(
  board: (Piece | null)[][],
  color: Color,
  castlingRights: BoardState['castlingRights'],
  isSquareAttackedFn: typeof isSquareAttacked
): Move[] {
  const moves: Move[] = [];

  if (color === 'white') {
    const row = 0;
    const attackerColor: Color = 'black';

    // Check if king is in check (king at [0,4])
    const kingInCheck = isSquareAttackedFn(board, { row, col: 4 }, attackerColor);

    if (!kingInCheck) {
      // White kingside castling
      if (castlingRights.whiteKingside) {
        const kingPiece = board[row][4];
        const rookPiece = board[row][7];

        if (
          kingPiece !== null &&
          kingPiece.type === 'king' &&
          kingPiece.color === 'white' &&
          rookPiece !== null &&
          rookPiece.type === 'rook' &&
          rookPiece.color === 'white' &&
          board[row][5] === null &&
          board[row][6] === null &&
          !isSquareAttackedFn(board, { row, col: 5 }, attackerColor) &&
          !isSquareAttackedFn(board, { row, col: 6 }, attackerColor)
        ) {
          moves.push({
            from: { row, col: 4 },
            to: { row, col: 6 },
            isCastling: true,
          });
        }
      }

      // White queenside castling
      if (castlingRights.whiteQueenside) {
        const kingPiece = board[row][4];
        const rookPiece = board[row][0];

        if (
          kingPiece !== null &&
          kingPiece.type === 'king' &&
          kingPiece.color === 'white' &&
          rookPiece !== null &&
          rookPiece.type === 'rook' &&
          rookPiece.color === 'white' &&
          board[row][1] === null &&
          board[row][2] === null &&
          board[row][3] === null &&
          !isSquareAttackedFn(board, { row, col: 2 }, attackerColor) &&
          !isSquareAttackedFn(board, { row, col: 3 }, attackerColor)
        ) {
          moves.push({
            from: { row, col: 4 },
            to: { row, col: 2 },
            isCastling: true,
          });
        }
      }
    }
  } else {
    const row = 7;
    const attackerColor: Color = 'white';

    // Check if king is in check (king at [7,4])
    const kingInCheck = isSquareAttackedFn(board, { row, col: 4 }, attackerColor);

    if (!kingInCheck) {
      // Black kingside castling
      if (castlingRights.blackKingside) {
        const kingPiece = board[row][4];
        const rookPiece = board[row][7];

        if (
          kingPiece !== null &&
          kingPiece.type === 'king' &&
          kingPiece.color === 'black' &&
          rookPiece !== null &&
          rookPiece.type === 'rook' &&
          rookPiece.color === 'black' &&
          board[row][5] === null &&
          board[row][6] === null &&
          !isSquareAttackedFn(board, { row, col: 5 }, attackerColor) &&
          !isSquareAttackedFn(board, { row, col: 6 }, attackerColor)
        ) {
          moves.push({
            from: { row, col: 4 },
            to: { row, col: 6 },
            isCastling: true,
          });
        }
      }

      // Black queenside castling
      if (castlingRights.blackQueenside) {
        const kingPiece = board[row][4];
        const rookPiece = board[row][0];

        if (
          kingPiece !== null &&
          kingPiece.type === 'king' &&
          kingPiece.color === 'black' &&
          rookPiece !== null &&
          rookPiece.type === 'rook' &&
          rookPiece.color === 'black' &&
          board[row][1] === null &&
          board[row][2] === null &&
          board[row][3] === null &&
          !isSquareAttackedFn(board, { row, col: 2 }, attackerColor) &&
          !isSquareAttackedFn(board, { row, col: 3 }, attackerColor)
        ) {
          moves.push({
            from: { row, col: 4 },
            to: { row, col: 2 },
            isCastling: true,
          });
        }
      }
    }
  }

  return moves;
}