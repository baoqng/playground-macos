import { Board, Position, Move, CastlingRights, Piece, PieceType, MoveType } from './types';
import { getPieceAt, isInBounds } from './boardUtils';

function isOpponentPiece(board: Board, position: Position, color: 'white' | 'black'): boolean {
  const piece = getPieceAt(board, position);
  if (piece === null) return false;
  return piece.color !== color;
}

function isFriendlyPiece(board: Board, position: Position, color: 'white' | 'black'): boolean {
  const piece = getPieceAt(board, position);
  if (piece === null) return false;
  return piece.color === color;
}

function isEmpty(board: Board, position: Position): boolean {
  return getPieceAt(board, position) === null;
}

function generatePawnMoves(
  board: Board,
  position: Position,
  piece: Piece,
  enPassantTarget: Position | null
): Move[] {
  const moves: Move[] = [];
  const { row, col } = position;
  const color = piece.color;

  const direction = color === 'white' ? -1 : 1;
  const startRow = color === 'white' ? 6 : 1;
  const promotionRow = color === 'white' ? 0 : 7;

  // Single advance
  const oneStep: Position = { row: row + direction, col };
  if (isInBounds(oneStep) && isEmpty(board, oneStep)) {
    if (oneStep.row === promotionRow) {
      const promotionPieces: PieceType[] = ['queen', 'rook', 'bishop', 'knight'];
      for (const promoPiece of promotionPieces) {
        moves.push({
          from: position,
          to: oneStep,
          piece,
          moveType: 'promotion' as MoveType,
          promotionPiece: promoPiece,
          promotion: promoPiece
        } as any);
      }
    } else {
      moves.push({
        from: position,
        to: oneStep,
        piece,
        moveType: 'normal' as MoveType
      });

      // Double advance from starting row
      if (row === startRow) {
        const twoStep: Position = { row: row + direction * 2, col };
        if (isInBounds(twoStep) && isEmpty(board, twoStep)) {
          moves.push({
            from: position,
            to: twoStep,
            piece,
            moveType: 'normal' as MoveType
          });
        }
      }
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    const capturePos: Position = { row: row + direction, col: captureCol };
    if (!isInBounds(capturePos)) continue;

    if (isOpponentPiece(board, capturePos, color)) {
      const capturedPiece = getPieceAt(board, capturePos);
      if (capturedPiece === null) continue;

      if (capturePos.row === promotionRow) {
        const promotionPieces: PieceType[] = ['queen', 'rook', 'bishop', 'knight'];
        for (const promoPiece of promotionPieces) {
          moves.push({
            from: position,
            to: capturePos,
            piece,
            moveType: 'promotion' as MoveType,
            capturedPiece,
            promotionPiece: promoPiece,
            promotion: promoPiece
          } as any);
        }
      } else {
        moves.push({
          from: position,
          to: capturePos,
          piece,
          moveType: 'capture' as MoveType,
          capturedPiece
        } as any);
      }
    }

    // En passant
    if (
      enPassantTarget !== null &&
      enPassantTarget.row === capturePos.row &&
      enPassantTarget.col === capturePos.col
    ) {
      const capturedPawnPos: Position = { row, col: captureCol };
      const capturedPawn = getPieceAt(board, capturedPawnPos);
      if (capturedPawn !== null) {
        moves.push({
          from: position,
          to: capturePos,
          piece,
          moveType: 'enPassant' as MoveType,
          capturedPiece: capturedPawn
        } as any);
      }
    }
  }

  return moves;
}

function generateKnightMoves(board: Board, position: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const { row, col } = position;
  const color = piece.color;

  const offsets = [
    { row: -2, col: -1 }, { row: -2, col: 1 },
    { row: -1, col: -2 }, { row: -1, col: 2 },
    { row: 1, col: -2 },  { row: 1, col: 2 },
    { row: 2, col: -1 },  { row: 2, col: 1 }
  ];

  for (const offset of offsets) {
    const target: Position = { row: row + offset.row, col: col + offset.col };
    if (!isInBounds(target)) continue;
    if (isFriendlyPiece(board, target, color)) continue;

    const targetPiece = getPieceAt(board, target);
    if (targetPiece !== null) {
      moves.push({
        from: position,
        to: target,
        piece,
        moveType: 'capture' as MoveType,
        capturedPiece: targetPiece
      } as any);
    } else {
      moves.push({
        from: position,
        to: target,
        piece,
        moveType: 'normal' as MoveType
      });
    }
  }

  return moves;
}

function generateSlidingMoves(
  board: Board,
  position: Position,
  piece: Piece,
  directions: { row: number; col: number }[]
): Move[] {
  const moves: Move[] = [];
  const { row, col } = position;
  const color = piece.color;

  for (const dir of directions) {
    let currentRow = row + dir.row;
    let currentCol = col + dir.col;

    while (true) {
      const target: Position = { row: currentRow, col: currentCol };
      if (!isInBounds(target)) break;

      if (isFriendlyPiece(board, target, color)) break;

      const targetPiece = getPieceAt(board, target);
      if (targetPiece !== null) {
        moves.push({
          from: position,
          to: target,
          piece,
          moveType: 'capture' as MoveType,
          capturedPiece: targetPiece
        } as any);
        break;
      }

      moves.push({
        from: position,
        to: target,
        piece,
        moveType: 'normal' as MoveType
      });

      currentRow += dir.row;
      currentCol += dir.col;
    }
  }

  return moves;
}

function generateBishopMoves(board: Board, position: Position, piece: Piece): Move[] {
  const directions = [
    { row: -1, col: -1 }, { row: -1, col: 1 },
    { row: 1, col: -1 },  { row: 1, col: 1 }
  ];
  return generateSlidingMoves(board, position, piece, directions);
}

function generateRookMoves(board: Board, position: Position, piece: Piece): Move[] {
  const directions = [
    { row: -1, col: 0 }, { row: 1, col: 0 },
    { row: 0, col: -1 }, { row: 0, col: 1 }
  ];
  return generateSlidingMoves(board, position, piece, directions);
}

function generateQueenMoves(board: Board, position: Position, piece: Piece): Move[] {
  const directions = [
    { row: -1, col: -1 }, { row: -1, col: 1 },
    { row: 1, col: -1 },  { row: 1, col: 1 },
    { row: -1, col: 0 },  { row: 1, col: 0 },
    { row: 0, col: -1 },  { row: 0, col: 1 }
  ];
  return generateSlidingMoves(board, position, piece, directions);
}

function getCastlingFlag(castlingRights: CastlingRights, key: string): boolean {
  // Support both camelCase variants: whiteKingside and whiteKingSide
  if (key in castlingRights) {
    return (castlingRights as any)[key];
  }
  return false;
}

function generateKingMoves(
  board: Board,
  position: Position,
  piece: Piece,
  castlingRights: CastlingRights
): Move[] {
  const moves: Move[] = [];
  const { row, col } = position;
  const color = piece.color;

  const offsets = [
    { row: -1, col: -1 }, { row: -1, col: 0 }, { row: -1, col: 1 },
    { row: 0, col: -1 },                        { row: 0, col: 1 },
    { row: 1, col: -1 },  { row: 1, col: 0 },  { row: 1, col: 1 }
  ];

  for (const offset of offsets) {
    const target: Position = { row: row + offset.row, col: col + offset.col };
    if (!isInBounds(target)) continue;
    if (isFriendlyPiece(board, target, color)) continue;

    const targetPiece = getPieceAt(board, target);
    if (targetPiece !== null) {
      moves.push({
        from: position,
        to: target,
        piece,
        moveType: 'capture' as MoveType,
        capturedPiece: targetPiece
      } as any);
    } else {
      moves.push({
        from: position,
        to: target,
        piece,
        moveType: 'normal' as MoveType
      });
    }
  }

  const cr = castlingRights as any;

  // Castling (pseudo-legal: only checks path is empty, not check constraints)
  if (color === 'white' && row === 7 && col === 4) {
    // Kingside - support both whiteKingside and whiteKingSide
    if (cr.whiteKingside || cr.whiteKingSide) {
      const f1: Position = { row: 7, col: 5 };
      const g1: Position = { row: 7, col: 6 };
      if (isEmpty(board, f1) && isEmpty(board, g1)) {
        moves.push({
          from: position,
          to: { row: 7, col: 6 },
          piece,
          moveType: 'castling' as MoveType
        });
      }
    }
    // Queenside - support both whiteQueenside and whiteQueenSide
    if (cr.whiteQueenside || cr.whiteQueenSide) {
      const d1: Position = { row: 7, col: 3 };
      const c1: Position = { row: 7, col: 2 };
      const b1: Position = { row: 7, col: 1 };
      if (isEmpty(board, d1) && isEmpty(board, c1) && isEmpty(board, b1)) {
        moves.push({
          from: position,
          to: { row: 7, col: 2 },
          piece,
          moveType: 'castling' as MoveType
        });
      }
    }
  }

  if (color === 'black' && row === 0 && col === 4) {
    // Kingside - support both blackKingside and blackKingSide
    if (cr.blackKingside || cr.blackKingSide) {
      const f8: Position = { row: 0, col: 5 };
      const g8: Position = { row: 0, col: 6 };
      if (isEmpty(board, f8) && isEmpty(board, g8)) {
        moves.push({
          from: position,
          to: { row: 0, col: 6 },
          piece,
          moveType: 'castling' as MoveType
        });
      }
    }
    // Queenside - support both blackQueenside and blackQueenSide
    if (cr.blackQueenside || cr.blackQueenSide) {
      const d8: Position = { row: 0, col: 3 };
      const c8: Position = { row: 0, col: 2 };
      const b8: Position = { row: 0, col: 1 };
      if (isEmpty(board, d8) && isEmpty(board, c8) && isEmpty(board, b8)) {
        moves.push({
          from: position,
          to: { row: 0, col: 2 },
          piece,
          moveType: 'castling' as MoveType
        });
      }
    }
  }

  return moves;
}

export function generatePseudoLegalMoves(
  board: Board,
  position: Position,
  enPassantTarget: Position | null,
  castlingRights: CastlingRights
): Move[] {
  if (board === null || board === undefined) {
    throw new TypeError('board must be a valid Board');
  }
  if (position === null || position === undefined) {
    throw new TypeError('position must be a valid Position');
  }
  if (!isInBounds(position)) {
    return [];
  }

  const piece = getPieceAt(board, position);
  if (piece === null) {
    return [];
  }

  switch (piece.type) {
    case 'pawn':
      return generatePawnMoves(board, position, piece, enPassantTarget);
    case 'knight':
      return generateKnightMoves(board, position, piece);
    case 'bishop':
      return generateBishopMoves(board, position, piece);
    case 'rook':
      return generateRookMoves(board, position, piece);
    case 'queen':
      return generateQueenMoves(board, position, piece);
    case 'king':
      return generateKingMoves(board, position, piece, castlingRights);
    default:
      throw new Error(`Unknown piece type: ${(piece as Piece).type}`);
  }
}