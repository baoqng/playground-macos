// bloom-deps:
import { Piece, Color, Move, CastlingRights } from '../types';
import { isSquareAttacked } from '../detection/isSquareAttacked';

export function getCastlingMoves(
  board: (Piece | null)[][],
  color: Color,
  castlingRights: CastlingRights
): Move[] {
  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('Board must be an 8x8 array');
  }
  for (let r = 0; r < 8; r++) {
    if (!Array.isArray(board[r]) || board[r].length !== 8) {
      throw new Error('Board must be an 8x8 array');
    }
    for (let c = 0; c < 8; c++) {
      const cell = board[r][c];
      if (cell !== null) {
        if (typeof cell !== 'object') {
          throw new Error('Board contains invalid Piece objects');
        }
        if (!('type' in cell) || !('color' in cell)) {
          throw new Error('Board contains invalid Piece objects');
        }
      }
    }
  }

  if (color !== 'white' && color !== 'black') {
    throw new Error('Color must be "white" or "black"');
  }

  if (
    typeof castlingRights !== 'object' ||
    castlingRights === null ||
    typeof castlingRights.whiteKingside !== 'boolean' ||
    typeof castlingRights.whiteQueenside !== 'boolean' ||
    typeof castlingRights.blackKingside !== 'boolean' ||
    typeof castlingRights.blackQueenside !== 'boolean'
  ) {
    throw new Error('CastlingRights object has missing or non-boolean properties');
  }

  if (typeof isSquareAttacked !== 'function') {
    throw new Error('isSquareAttacked function is unavailable');
  }

  const moves: Move[] = [];
  const row = color === 'white' ? 7 : 0;
  const opponentColor: Color = color === 'white' ? 'black' : 'white';

  const kingsideRight = color === 'white' ? castlingRights.whiteKingside : castlingRights.blackKingside;
  const queensideRight = color === 'white' ? castlingRights.whiteQueenside : castlingRights.blackQueenside;

  const king = board[row][4];
  if (!king || king.type !== 'king' || king.color !== color) {
    return moves;
  }

  const testAttacked = (r: number, c: number): boolean => {
    const result = isSquareAttacked(board, { row: r, col: c }, opponentColor);
    if (typeof result !== 'boolean') {
      throw new Error('isSquareAttacked function returned non-boolean value');
    }
    return result;
  };

  if (kingsideRight) {
    const rook = board[row][7];
    const f1Empty = board[row][5] === null;
    const g1Empty = board[row][6] === null;

    if (
      rook &&
      rook.type === 'rook' &&
      rook.color === color &&
      f1Empty &&
      g1Empty &&
      !testAttacked(row, 4) &&
      !testAttacked(row, 5) &&
      !testAttacked(row, 6)
    ) {
      moves.push({
        from: { row, col: 4 },
        to: { row, col: 6 },
        isCastling: true,
      });
    }
  }

  if (queensideRight) {
    const rook = board[row][0];
    const d1Empty = board[row][3] === null;
    const c1Empty = board[row][2] === null;
    const b1Empty = board[row][1] === null;

    if (
      rook &&
      rook.type === 'rook' &&
      rook.color === color &&
      d1Empty &&
      c1Empty &&
      b1Empty &&
      !testAttacked(row, 4) &&
      !testAttacked(row, 3) &&
      !testAttacked(row, 2)
    ) {
      moves.push({
        from: { row, col: 4 },
        to: { row, col: 2 },
        isCastling: true,
      });
    }
  }

  return moves;
}