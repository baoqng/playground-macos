import {
  PieceType,
  PieceColor,
  MoveType,
  Board,
  Position,
  Piece,
  Move,
} from './types';
import {
  getPiece,
  isInBounds,
} from './board';

function validateBoard(board: Board): void {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be an array');
  }
  if (board.length !== 8) {
    throw new Error('board must have exactly 8 rows');
  }
  for (let i = 0; i < board.length; i++) {
    if (!Array.isArray(board[i])) {
      throw new TypeError(`board row ${i} must be an array`);
    }
    if (board[i].length !== 8) {
      throw new Error(`board row ${i} must have exactly 8 columns`);
    }
  }
}

function validatePosition(pos: Position): void {
  if (pos === null || typeof pos !== 'object') {
    throw new TypeError('position must be an object');
  }
  if (typeof pos.row !== 'number' || typeof pos.col !== 'number') {
    throw new TypeError('position row and col must be numbers');
  }
  if (!Number.isInteger(pos.row) || !Number.isInteger(pos.col)) {
    throw new TypeError('position row and col must be integers');
  }
  if (pos.row < 0 || pos.row > 7 || pos.col < 0 || pos.col > 7) {
    throw new Error(`position (${pos.row}, ${pos.col}) is out of bounds`);
  }
}

function validatePiece(piece: Piece): void {
  if (piece === null || typeof piece !== 'object') {
    throw new TypeError('piece must be an object');
  }
  if (!Object.values(PieceType).includes(piece.type)) {
    throw new TypeError(`invalid piece type: ${piece.type}`);
  }
  if (!Object.values(PieceColor).includes(piece.color)) {
    throw new TypeError(`invalid piece color: ${piece.color}`);
  }
  if (typeof piece.hasMoved !== 'boolean') {
    throw new TypeError('piece.hasMoved must be a boolean');
  }
}

export function getSlidingMoves(
  board: Board,
  pos: Position,
  piece: Piece,
  directions: Position[]
): Move[] {
  const moves: Move[] = [];

  for (const dir of directions) {
    let current: Position = { row: pos.row + dir.row, col: pos.col + dir.col };

    while (isInBounds(current)) {
      const target = getPiece(board, current);

      if (target === null) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: current.row, col: current.col },
          type: MoveType.Normal,
        });
      } else if (target.color !== piece.color) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: current.row, col: current.col },
          type: MoveType.Capture,
          capturedPiece: target,
        });
        break;
      } else {
        break;
      }

      current = { row: current.row + dir.row, col: current.col + dir.col };
    }
  }

  return moves;
}

export function getPawnRawMoves(board: Board, pos: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const direction = piece.color === PieceColor.White ? -1 : 1;
  const startRow = piece.color === PieceColor.White ? 6 : 1;
  const promotionRow = piece.color === PieceColor.White ? 0 : 7;

  // One step forward
  const oneStep: Position = { row: pos.row + direction, col: pos.col };
  if (isInBounds(oneStep) && getPiece(board, oneStep) === null) {
    const isPromotion = oneStep.row === promotionRow;
    if (isPromotion) {
      // Generate promotion moves for all four piece types, with Queen as default
      const promotionTypes = [PieceType.Queen, PieceType.Rook, PieceType.Bishop, PieceType.Knight];
      for (const promType of promotionTypes) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: oneStep.row, col: oneStep.col },
          type: MoveType.Promotion,
          promotionType: promType,
        });
      }
    } else {
      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: oneStep.row, col: oneStep.col },
        type: MoveType.Normal,
      });
    }

    // Two steps forward from starting position
    if (pos.row === startRow) {
      const twoStep: Position = { row: pos.row + 2 * direction, col: pos.col };
      if (isInBounds(twoStep) && getPiece(board, twoStep) === null) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: twoStep.row, col: twoStep.col },
          type: MoveType.Normal,
        });
      }
    }
  }

  // Diagonal captures
  const captureCols = [pos.col - 1, pos.col + 1];
  for (const captureCol of captureCols) {
    const capturePos: Position = { row: pos.row + direction, col: captureCol };
    if (isInBounds(capturePos)) {
      const target = getPiece(board, capturePos);
      if (target !== null && target.color !== piece.color) {
        const isPromotion = capturePos.row === promotionRow;
        if (isPromotion) {
          const promotionTypes = [PieceType.Queen, PieceType.Rook, PieceType.Bishop, PieceType.Knight];
          for (const promType of promotionTypes) {
            moves.push({
              from: { row: pos.row, col: pos.col },
              to: { row: capturePos.row, col: capturePos.col },
              type: MoveType.PromotionCapture,
              capturedPiece: target,
              promotionType: promType,
            });
          }
        } else {
          moves.push({
            from: { row: pos.row, col: pos.col },
            to: { row: capturePos.row, col: capturePos.col },
            type: MoveType.Capture,
            capturedPiece: target,
          });
        }
      }
    }
  }

  // En passant captures
  const enPassantRow = piece.color === PieceColor.White ? 3 : 4;
  if (pos.row === enPassantRow) {
    for (const captureCol of captureCols) {
      const adjacentPos: Position = { row: pos.row, col: captureCol };
      const capturePos: Position = { row: pos.row + direction, col: captureCol };
      if (isInBounds(adjacentPos) && isInBounds(capturePos)) {
        const adjacentPiece = getPiece(board, adjacentPos);
        const targetSquare = getPiece(board, capturePos);
        if (
          adjacentPiece !== null &&
          adjacentPiece.type === PieceType.Pawn &&
          adjacentPiece.color !== piece.color &&
          targetSquare === null
        ) {
          moves.push({
            from: { row: pos.row, col: pos.col },
            to: { row: capturePos.row, col: capturePos.col },
            type: MoveType.EnPassant,
            capturedPiece: adjacentPiece,
          });
        }
      }
    }
  }

  return moves;
}

export function getRookRawMoves(board: Board, pos: Position, piece: Piece): Move[] {
  const directions: Position[] = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];
  return getSlidingMoves(board, pos, piece, directions);
}

export function getBishopRawMoves(board: Board, pos: Position, piece: Piece): Move[] {
  const directions: Position[] = [
    { row: -1, col: -1 },
    { row: -1, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 1 },
  ];
  return getSlidingMoves(board, pos, piece, directions);
}

export function getQueenRawMoves(board: Board, pos: Position, piece: Piece): Move[] {
  const directions: Position[] = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
    { row: -1, col: -1 },
    { row: -1, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 1 },
  ];
  return getSlidingMoves(board, pos, piece, directions);
}

export function getKnightRawMoves(board: Board, pos: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const offsets: Position[] = [
    { row: -2, col: -1 },
    { row: -2, col: 1 },
    { row: -1, col: -2 },
    { row: -1, col: 2 },
    { row: 1, col: -2 },
    { row: 1, col: 2 },
    { row: 2, col: -1 },
    { row: 2, col: 1 },
  ];

  for (const offset of offsets) {
    const target: Position = { row: pos.row + offset.row, col: pos.col + offset.col };
    if (!isInBounds(target)) continue;

    const targetPiece = getPiece(board, target);
    if (targetPiece === null) {
      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: target.row, col: target.col },
        type: MoveType.Normal,
      });
    } else if (targetPiece.color !== piece.color) {
      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: target.row, col: target.col },
        type: MoveType.Capture,
        capturedPiece: targetPiece,
      });
    }
  }

  return moves;
}

export function getKingRawMoves(board: Board, pos: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const offsets: Position[] = [
    { row: -1, col: -1 },
    { row: -1, col: 0 },
    { row: -1, col: 1 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 0 },
    { row: 1, col: 1 },
  ];

  for (const offset of offsets) {
    const target: Position = { row: pos.row + offset.row, col: pos.col + offset.col };
    if (!isInBounds(target)) continue;

    const targetPiece = getPiece(board, target);
    if (targetPiece === null) {
      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: target.row, col: target.col },
        type: MoveType.Normal,
      });
    } else if (targetPiece.color !== piece.color) {
      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: target.row, col: target.col },
        type: MoveType.Capture,
        capturedPiece: targetPiece,
      });
    }
  }

  // Castling
  if (!piece.hasMoved) {
    const row = pos.row;

    // Kingside castling
    const kingsideRookPos: Position = { row: row, col: 7 };
    const kingsideRook = getPiece(board, kingsideRookPos);
    if (
      kingsideRook !== null &&
      kingsideRook.type === PieceType.Rook &&
      kingsideRook.color === piece.color &&
      !kingsideRook.hasMoved
    ) {
      const path1 = getPiece(board, { row: row, col: 5 });
      const path2 = getPiece(board, { row: row, col: 6 });
      if (path1 === null && path2 === null) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: row, col: 6 },
          type: MoveType.CastleKingside,
        });
      }
    }

    // Queenside castling
    const queensideRookPos: Position = { row: row, col: 0 };
    const queensideRook = getPiece(board, queensideRookPos);
    if (
      queensideRook !== null &&
      queensideRook.type === PieceType.Rook &&
      queensideRook.color === piece.color &&
      !queensideRook.hasMoved
    ) {
      const path1 = getPiece(board, { row: row, col: 1 });
      const path2 = getPiece(board, { row: row, col: 2 });
      const path3 = getPiece(board, { row: row, col: 3 });
      if (path1 === null && path2 === null && path3 === null) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: row, col: 2 },
          type: MoveType.CastleQueenside,
        });
      }
    }
  }

  return moves;
}

export function getRawMoves(board: Board, pos: Position): Move[] {
  try {
    validateBoard(board);
  } catch (error) {
    throw new Error(`getRawMoves: invalid board: ${(error as Error).message}`, { cause: error });
  }

  try {
    validatePosition(pos);
  } catch (error) {
    throw new Error(`getRawMoves: invalid position: ${(error as Error).message}`, { cause: error });
  }

  const piece = getPiece(board, pos);

  if (piece === null) {
    return [];
  }

  try {
    validatePiece(piece);
  } catch (error) {
    throw new Error(`getRawMoves: invalid piece at (${pos.row}, ${pos.col}): ${(error as Error).message}`, { cause: error });
  }

  switch (piece.type) {
    case PieceType.Pawn:
      return getPawnRawMoves(board, pos, piece);
    case PieceType.Rook:
      return getRookRawMoves(board, pos, piece);
    case PieceType.Knight:
      return getKnightRawMoves(board, pos, piece);
    case PieceType.Bishop:
      return getBishopRawMoves(board, pos, piece);
    case PieceType.Queen:
      return getQueenRawMoves(board, pos, piece);
    case PieceType.King:
      return getKingRawMoves(board, pos, piece);
    default: {
      const exhaustive: never = piece.type;
      throw new Error(`getRawMoves: unhandled piece type: ${exhaustive}`);
    }
  }
}