// bloom-deps:
import { Board, Position, Move, CastlingRights, Piece, PieceType } from './types';

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function getPieceAt(board: Board, row: number, col: number): Piece | null {
  if (!isInBounds(row, col)) return null;
  const cell = board[row][col];
  return cell !== undefined ? cell : null;
}

function isEnemy(piece: Piece, color: string): boolean {
  return piece.color !== color;
}

function generateSlidingMoves(
  board: Board,
  from: Position,
  directions: { dr: number; dc: number }[],
  color: string
): Move[] {
  const moves: Move[] = [];
  for (const { dr, dc } of directions) {
    let r = from.row + dr;
    let c = from.col + dc;
    while (isInBounds(r, c)) {
      const target = getPieceAt(board, r, c);
      if (target === null) {
        moves.push({ from: { row: from.row, col: from.col }, to: { row: r, col: c }, capturedPiece: null });
      } else {
        if (isEnemy(target, color)) {
          moves.push({ from: { row: from.row, col: from.col }, to: { row: r, col: c }, capturedPiece: target });
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }
  return moves;
}

function generatePawnMoves(
  board: Board,
  from: Position,
  color: string,
  enPassantTarget: Position | null
): Move[] {
  const moves: Move[] = [];
  // White pawns: start at row 6, move toward row 0 (direction = -1)
  // Black pawns: start at row 1, move toward row 7 (direction = +1)
  const direction = color === 'white' ? -1 : 1;
  const startRow = color === 'white' ? 6 : 1;
  const promotionRow = color === 'white' ? 0 : 7;

  const { row, col } = from;

  // Single advance
  const oneAhead = row + direction;
  if (isInBounds(oneAhead, col)) {
    const oneAheadPiece = getPieceAt(board, oneAhead, col);
    if (oneAheadPiece === null) {
      if (oneAhead === promotionRow) {
        const promotionPieces: PieceType[] = ['queen', 'rook', 'bishop', 'knight'];
        for (const pp of promotionPieces) {
          moves.push({
            from: { row, col },
            to: { row: oneAhead, col },
            capturedPiece: null,
            isPromotion: true,
            promotionPiece: pp
          });
        }
      } else {
        moves.push({
          from: { row, col },
          to: { row: oneAhead, col },
          capturedPiece: null
        });
      }

      // Double advance from start row
      if (row === startRow) {
        const twoAhead = row + direction * 2;
        if (isInBounds(twoAhead, col)) {
          const twoAheadPiece = getPieceAt(board, twoAhead, col);
          if (twoAheadPiece === null) {
            moves.push({
              from: { row, col },
              to: { row: twoAhead, col },
              capturedPiece: null
            });
          }
        }
      }
    }
  }

  // Diagonal captures
  for (const dc of [-1, 1]) {
    const captureRow = row + direction;
    const captureCol = col + dc;
    if (isInBounds(captureRow, captureCol)) {
      const targetPiece = getPieceAt(board, captureRow, captureCol);
      if (targetPiece !== null && isEnemy(targetPiece, color)) {
        if (captureRow === promotionRow) {
          const promotionPieces: PieceType[] = ['queen', 'rook', 'bishop', 'knight'];
          for (const pp of promotionPieces) {
            moves.push({
              from: { row, col },
              to: { row: captureRow, col: captureCol },
              capturedPiece: targetPiece,
              isPromotion: true,
              promotionPiece: pp
            });
          }
        } else {
          moves.push({
            from: { row, col },
            to: { row: captureRow, col: captureCol },
            capturedPiece: targetPiece
          });
        }
      }

      // En passant
      if (
        enPassantTarget !== null &&
        typeof enPassantTarget === 'object' &&
        captureRow === enPassantTarget.row &&
        captureCol === enPassantTarget.col
      ) {
        // The captured pawn is on the same row as the moving pawn, one column over
        const capturedPawnRow = row; // same row as moving pawn (not captureRow)
        const capturedPawnPiece = getPieceAt(board, capturedPawnRow, captureCol);
        moves.push({
          from: { row, col },
          to: { row: captureRow, col: captureCol },
          capturedPiece: capturedPawnPiece,
          isEnPassant: true
        });
      }
    }
  }

  return moves;
}

function generateKnightMoves(board: Board, from: Position, color: string): Move[] {
  const moves: Move[] = [];
  const offsets = [
    { dr: -2, dc: -1 }, { dr: -2, dc: 1 },
    { dr: -1, dc: -2 }, { dr: -1, dc: 2 },
    { dr: 1, dc: -2 },  { dr: 1, dc: 2 },
    { dr: 2, dc: -1 },  { dr: 2, dc: 1 }
  ];
  for (const { dr, dc } of offsets) {
    const r = from.row + dr;
    const c = from.col + dc;
    if (isInBounds(r, c)) {
      const target = getPieceAt(board, r, c);
      if (target === null) {
        moves.push({ from: { row: from.row, col: from.col }, to: { row: r, col: c }, capturedPiece: null });
      } else if (isEnemy(target, color)) {
        moves.push({ from: { row: from.row, col: from.col }, to: { row: r, col: c }, capturedPiece: target });
      }
    }
  }
  return moves;
}

function generateKingMoves(
  board: Board,
  from: Position,
  color: string,
  castlingRights: CastlingRights
): Move[] {
  const moves: Move[] = [];
  const offsets = [
    { dr: -1, dc: -1 }, { dr: -1, dc: 0 }, { dr: -1, dc: 1 },
    { dr: 0, dc: -1 },                       { dr: 0, dc: 1 },
    { dr: 1, dc: -1 },  { dr: 1, dc: 0 },  { dr: 1, dc: 1 }
  ];
  for (const { dr, dc } of offsets) {
    const r = from.row + dr;
    const c = from.col + dc;
    if (isInBounds(r, c)) {
      const target = getPieceAt(board, r, c);
      if (target === null) {
        moves.push({ from: { row: from.row, col: from.col }, to: { row: r, col: c }, capturedPiece: null });
      } else if (isEnemy(target, color)) {
        moves.push({ from: { row: from.row, col: from.col }, to: { row: r, col: c }, capturedPiece: target });
      }
    }
  }

  // Castling
  if (color === 'white' && from.row === 7 && from.col === 4) {
    // Kingside
    if (castlingRights.whiteKingside) {
      const f = getPieceAt(board, 7, 5);
      const g = getPieceAt(board, 7, 6);
      if (f === null && g === null) {
        moves.push({
          from: { row: 7, col: 4 },
          to: { row: 7, col: 6 },
          capturedPiece: null,
          isCastling: true
        });
      }
    }
    // Queenside
    if (castlingRights.whiteQueenside) {
      const d = getPieceAt(board, 7, 3);
      const c2 = getPieceAt(board, 7, 2);
      const b = getPieceAt(board, 7, 1);
      if (d === null && c2 === null && b === null) {
        moves.push({
          from: { row: 7, col: 4 },
          to: { row: 7, col: 2 },
          capturedPiece: null,
          isCastling: true
        });
      }
    }
  }

  if (color === 'black' && from.row === 0 && from.col === 4) {
    // Kingside
    if (castlingRights.blackKingside) {
      const f = getPieceAt(board, 0, 5);
      const g = getPieceAt(board, 0, 6);
      if (f === null && g === null) {
        moves.push({
          from: { row: 0, col: 4 },
          to: { row: 0, col: 6 },
          capturedPiece: null,
          isCastling: true
        });
      }
    }
    // Queenside
    if (castlingRights.blackQueenside) {
      const d = getPieceAt(board, 0, 3);
      const c2 = getPieceAt(board, 0, 2);
      const b = getPieceAt(board, 0, 1);
      if (d === null && c2 === null && b === null) {
        moves.push({
          from: { row: 0, col: 4 },
          to: { row: 0, col: 2 },
          capturedPiece: null,
          isCastling: true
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
  if (typeof board !== 'object' || board === null) {
    throw new TypeError('board must be a valid Board');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a valid Position');
  }
  if (typeof castlingRights !== 'object' || castlingRights === null) {
    throw new TypeError('castlingRights must be a valid CastlingRights object');
  }

  const { row, col } = position;

  if (!isInBounds(row, col)) {
    throw new Error(`Position (${row}, ${col}) is out of bounds`);
  }

  const piece = getPieceAt(board, row, col);
  if (piece === null) {
    return [];
  }

  const { type, color } = piece;

  switch (type) {
    case 'pawn':
      return generatePawnMoves(board, position, color, enPassantTarget);

    case 'rook':
      return generateSlidingMoves(board, position, [
        { dr: -1, dc: 0 }, { dr: 1, dc: 0 },
        { dr: 0, dc: -1 }, { dr: 0, dc: 1 }
      ], color);

    case 'bishop':
      return generateSlidingMoves(board, position, [
        { dr: -1, dc: -1 }, { dr: -1, dc: 1 },
        { dr: 1, dc: -1 },  { dr: 1, dc: 1 }
      ], color);

    case 'queen':
      return generateSlidingMoves(board, position, [
        { dr: -1, dc: 0 },  { dr: 1, dc: 0 },
        { dr: 0, dc: -1 },  { dr: 0, dc: 1 },
        { dr: -1, dc: -1 }, { dr: -1, dc: 1 },
        { dr: 1, dc: -1 },  { dr: 1, dc: 1 }
      ], color);

    case 'knight':
      return generateKnightMoves(board, position, color);

    case 'king':
      return generateKingMoves(board, position, color, castlingRights);

    default:
      return [];
  }
}