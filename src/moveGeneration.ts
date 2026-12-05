// bloom-deps:

import { Board, Position, Move, CastlingRights, Piece, PieceType } from './types';

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function getPiece(board: Board, row: number, col: number): Piece | null {
  if (!isInBounds(row, col)) return null;
  return board[row][col];
}

export function getSlidingMoves(
  board: Board,
  position: Position,
  directions: [number, number][]
): Move[] {
  const { row, col } = position;
  const piece = getPiece(board, row, col);
  if (!piece) return [];

  const moves: Move[] = [];

  for (const [dr, dc] of directions) {
    let r = row + dr;
    let c = col + dc;

    while (isInBounds(r, c)) {
      const target = getPiece(board, r, c);
      if (target === null) {
        moves.push({
          from: { row, col },
          to: { row: r, col: c },
          capturedPiece: null,
        });
      } else {
        if (target.color !== piece.color) {
          moves.push({
            from: { row, col },
            to: { row: r, col: c },
            capturedPiece: target,
          });
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return moves;
}

export function getPawnMoves(
  board: Board,
  position: Position,
  enPassantTarget: Position | null
): Move[] {
  const { row, col } = position;
  const piece = getPiece(board, row, col);
  if (!piece || piece.type !== 'pawn') return [];

  const moves: Move[] = [];
  const isWhite = piece.color === 'white';

  // White pawns move from row 6 toward row 0 (direction = -1)
  // Black pawns move from row 1 toward row 7 (direction = +1)
  const direction = isWhite ? -1 : 1;
  const startRow = isWhite ? 6 : 1;
  const promotionRow = isWhite ? 0 : 7;

  // Single advance
  const oneStep = row + direction;
  if (isInBounds(oneStep, col) && getPiece(board, oneStep, col) === null) {
    if (oneStep === promotionRow) {
      const promotionPieces: PieceType[] = ['queen', 'rook', 'bishop', 'knight'];
      for (const promotionPiece of promotionPieces) {
        moves.push({
          from: { row, col },
          to: { row: oneStep, col },
          capturedPiece: null,
          isPromotion: true,
          promotionPiece,
        });
      }
    } else {
      moves.push({
        from: { row, col },
        to: { row: oneStep, col },
        capturedPiece: null,
      });

      // Double advance from start row
      if (row === startRow) {
        const twoStep = row + 2 * direction;
        if (isInBounds(twoStep, col) && getPiece(board, twoStep, col) === null) {
          moves.push({
            from: { row, col },
            to: { row: twoStep, col },
            capturedPiece: null,
          });
        }
      }
    }
  }

  // Diagonal captures
  for (const dc of [-1, 1]) {
    const captureRow = row + direction;
    const captureCol = col + dc;
    if (isInBounds(captureRow, captureCol)) {
      const target = getPiece(board, captureRow, captureCol);
      if (target !== null && target.color !== piece.color) {
        if (captureRow === promotionRow) {
          const promotionPieces: PieceType[] = ['queen', 'rook', 'bishop', 'knight'];
          for (const promotionPiece of promotionPieces) {
            moves.push({
              from: { row, col },
              to: { row: captureRow, col: captureCol },
              capturedPiece: target,
              isPromotion: true,
              promotionPiece,
            });
          }
        } else {
          moves.push({
            from: { row, col },
            to: { row: captureRow, col: captureCol },
            capturedPiece: target,
          });
        }
      }

      // En passant
      if (
        enPassantTarget !== null &&
        captureRow === enPassantTarget.row &&
        captureCol === enPassantTarget.col
      ) {
        // The captured pawn is on the same row as the moving pawn, adjacent column
        const capturedPawnRow = row; // en passant captured pawn is on same row as attacker
        const capturedPawnPiece = getPiece(board, capturedPawnRow, captureCol);
        moves.push({
          from: { row, col },
          to: { row: captureRow, col: captureCol },
          capturedPiece: capturedPawnPiece,
          isEnPassant: true,
        });
      }
    }
  }

  return moves;
}

export function getRookMoves(board: Board, position: Position): Move[] {
  const directions: [number, number][] = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];
  return getSlidingMoves(board, position, directions);
}

export function getKnightMoves(board: Board, position: Position): Move[] {
  const { row, col } = position;
  const piece = getPiece(board, row, col);
  if (!piece) return [];

  const moves: Move[] = [];
  const offsets: [number, number][] = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2],  [1, 2],
    [2, -1],  [2, 1],
  ];

  for (const [dr, dc] of offsets) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const target = getPiece(board, r, c);
      if (target === null || target.color !== piece.color) {
        moves.push({
          from: { row, col },
          to: { row: r, col: c },
          capturedPiece: target ?? null,
        });
      }
    }
  }

  return moves;
}

export function getBishopMoves(board: Board, position: Position): Move[] {
  const directions: [number, number][] = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  return getSlidingMoves(board, position, directions);
}

export function getQueenMoves(board: Board, position: Position): Move[] {
  const directions: [number, number][] = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  return getSlidingMoves(board, position, directions);
}

export function getKingMoves(
  board: Board,
  position: Position,
  castlingRights: CastlingRights
): Move[] {
  const { row, col } = position;
  const piece = getPiece(board, row, col);
  if (!piece || piece.type !== 'king') return [];

  const moves: Move[] = [];
  const offsets: [number, number][] = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];

  for (const [dr, dc] of offsets) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const target = getPiece(board, r, c);
      if (target === null || target.color !== piece.color) {
        moves.push({
          from: { row, col },
          to: { row: r, col: c },
          capturedPiece: target ?? null,
        });
      }
    }
  }

  const isWhite = piece.color === 'white';

  // Castling: White king starts at row 7 col 4, Black king at row 0 col 4
  const castlingRow = isWhite ? 7 : 0;

  if (row === castlingRow && col === 4) {
    // Kingside castling
    const kingsideRight = isWhite
      ? castlingRights.whiteKingside
      : castlingRights.blackKingside;

    if (kingsideRight) {
      const sq1 = getPiece(board, castlingRow, 5);
      const sq2 = getPiece(board, castlingRow, 6);
      const rookSq = getPiece(board, castlingRow, 7);
      if (
        sq1 === null &&
        sq2 === null &&
        rookSq !== null &&
        rookSq.type === 'rook' &&
        rookSq.color === piece.color
      ) {
        moves.push({
          from: { row, col },
          to: { row: castlingRow, col: 6 },
          capturedPiece: null,
          isCastling: true,
        });
      }
    }

    // Queenside castling
    const queensideRight = isWhite
      ? castlingRights.whiteQueenside
      : castlingRights.blackQueenside;

    if (queensideRight) {
      const sq1 = getPiece(board, castlingRow, 3);
      const sq2 = getPiece(board, castlingRow, 2);
      const sq3 = getPiece(board, castlingRow, 1);
      const rookSq = getPiece(board, castlingRow, 0);
      if (
        sq1 === null &&
        sq2 === null &&
        sq3 === null &&
        rookSq !== null &&
        rookSq.type === 'rook' &&
        rookSq.color === piece.color
      ) {
        moves.push({
          from: { row, col },
          to: { row: castlingRow, col: 2 },
          capturedPiece: null,
          isCastling: true,
        });
      }
    }
  }

  return moves;
}

export function getPseudoLegalMoves(
  board: Board,
  position: Position,
  enPassantTarget: Position | null,
  castlingRights: CastlingRights
): Move[] {
  if (
    typeof position !== 'object' ||
    position === null ||
    typeof position.row !== 'number' ||
    typeof position.col !== 'number'
  ) {
    throw new TypeError('position must be an object with numeric row and col properties');
  }

  if (!isInBounds(position.row, position.col)) {
    throw new Error('position is out of board bounds');
  }

  const { row, col } = position;
  const piece = getPiece(board, row, col);
  if (!piece) return [];

  switch (piece.type) {
    case 'pawn':
      return getPawnMoves(board, position, enPassantTarget);
    case 'rook':
      return getRookMoves(board, position);
    case 'knight':
      return getKnightMoves(board, position);
    case 'bishop':
      return getBishopMoves(board, position);
    case 'queen':
      return getQueenMoves(board, position);
    case 'king':
      return getKingMoves(board, position, castlingRights);
    default:
      return [];
  }
}