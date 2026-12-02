// bloom-deps:

import {
  BoardState,
  Color,
  Move,
  MoveType,
  Piece,
  PieceType,
  Position,
} from './types';
import {
  getPieceAt,
  isInBounds,
} from './board';

function buildMove(
  from: Position,
  to: Position,
  piece: Piece,
  capturedPiece: Piece | null,
  moveType: MoveType,
  promotionPiece?: PieceType
): Move {
  const move: Move = {
    from: { row: from.row, col: from.col },
    to: { row: to.row, col: to.col },
    piece,
    capturedPiece,
    moveType,
  };
  if (promotionPiece !== undefined) {
    move.promotionPiece = promotionPiece;
  }
  return move;
}

function normalizePosition(pos: Position): Position {
  if (
    pos === null ||
    pos === undefined ||
    typeof pos.row !== 'number' ||
    typeof pos.col !== 'number'
  ) {
    throw new TypeError('Position must have numeric row and col fields');
  }
  return { row: Math.floor(pos.row), col: Math.floor(pos.col) };
}

function validateBoardState(board: BoardState): void {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (board.length !== 8) {
    throw new Error('board must have exactly 8 rows');
  }
  for (let r = 0; r < board.length; r++) {
    if (!Array.isArray(board[r])) {
      throw new TypeError(`board row ${r} must be an array`);
    }
    if (board[r].length !== 8) {
      throw new Error(`board row ${r} must have exactly 8 columns`);
    }
  }
}

function validateColor(color: Color): void {
  if (color !== Color.White && color !== Color.Black) {
    throw new TypeError(`color must be Color.White or Color.Black, got: ${color}`);
  }
}

export function getSlidingMoves(
  board: BoardState,
  pos: Position,
  color: Color,
  directions: Position[]
): Move[] {
  validateBoardState(board);
  const normalizedPos = normalizePosition(pos);
  validateColor(color);

  if (!isInBounds(normalizedPos)) {
    throw new Error(`Position ${normalizedPos.row},${normalizedPos.col} is out of bounds`);
  }

  const piece = getPieceAt(board, normalizedPos);
  if (!piece) {
    throw new Error(`No piece at position ${normalizedPos.row},${normalizedPos.col}`);
  }

  if (!Array.isArray(directions)) {
    throw new TypeError('directions must be an array of Position objects');
  }

  const moves: Move[] = [];

  for (const dir of directions) {
    const normalizedDir = normalizePosition(dir);
    let currentRow = normalizedPos.row + normalizedDir.row;
    let currentCol = normalizedPos.col + normalizedDir.col;

    while (isInBounds({ row: currentRow, col: currentCol })) {
      const target: Position = { row: currentRow, col: currentCol };
      const targetPiece = getPieceAt(board, target);

      if (targetPiece === null) {
        moves.push(buildMove(normalizedPos, target, piece, null, MoveType.Normal));
      } else if (targetPiece.color !== color) {
        moves.push(buildMove(normalizedPos, target, piece, targetPiece, MoveType.Normal));
        break;
      } else {
        break;
      }

      currentRow += normalizedDir.row;
      currentCol += normalizedDir.col;
    }
  }

  return moves;
}

export function getPawnMoves(board: BoardState, pos: Position, color: Color): Move[] {
  validateBoardState(board);
  const normalizedPos = normalizePosition(pos);
  validateColor(color);

  if (!isInBounds(normalizedPos)) {
    throw new Error(`Position ${normalizedPos.row},${normalizedPos.col} is out of bounds`);
  }

  const piece = getPieceAt(board, normalizedPos);
  if (!piece) {
    throw new Error(`No piece at position ${normalizedPos.row},${normalizedPos.col}`);
  }

  if (piece.type !== PieceType.Pawn) {
    throw new Error(`Piece at ${normalizedPos.row},${normalizedPos.col} is not a pawn`);
  }

  const moves: Move[] = [];
  const direction = color === Color.White ? -1 : 1;
  const startRow = color === Color.White ? 6 : 1;
  const promotionRow = color === Color.White ? 0 : 7;

  const oneStep: Position = { row: normalizedPos.row + direction, col: normalizedPos.col };
  if (isInBounds(oneStep)) {
    const oneStepPiece = getPieceAt(board, oneStep);
    if (oneStepPiece === null) {
      if (oneStep.row === promotionRow) {
        moves.push(buildMove(normalizedPos, oneStep, piece, null, MoveType.Promotion, PieceType.Queen));
      } else {
        moves.push(buildMove(normalizedPos, oneStep, piece, null, MoveType.Normal));
      }

      if (normalizedPos.row === startRow) {
        const twoStep: Position = { row: normalizedPos.row + direction * 2, col: normalizedPos.col };
        if (isInBounds(twoStep)) {
          const twoStepPiece = getPieceAt(board, twoStep);
          if (twoStepPiece === null) {
            moves.push(buildMove(normalizedPos, twoStep, piece, null, MoveType.DoublePawnPush));
          }
        }
      }
    }
  }

  const captureOffsets = [-1, 1];
  for (const colOffset of captureOffsets) {
    const captureTarget: Position = {
      row: normalizedPos.row + direction,
      col: normalizedPos.col + colOffset,
    };
    if (isInBounds(captureTarget)) {
      const capturePiece = getPieceAt(board, captureTarget);
      if (capturePiece !== null && capturePiece.color !== color) {
        if (captureTarget.row === promotionRow) {
          moves.push(buildMove(normalizedPos, captureTarget, piece, capturePiece, MoveType.Promotion, PieceType.Queen));
        } else {
          moves.push(buildMove(normalizedPos, captureTarget, piece, capturePiece, MoveType.Normal));
        }
      }
    }
  }

  return moves;
}

export function getRookMoves(board: BoardState, pos: Position, color: Color): Move[] {
  validateBoardState(board);
  const normalizedPos = normalizePosition(pos);
  validateColor(color);

  if (!isInBounds(normalizedPos)) {
    throw new Error(`Position ${normalizedPos.row},${normalizedPos.col} is out of bounds`);
  }

  const piece = getPieceAt(board, normalizedPos);
  if (!piece) {
    throw new Error(`No piece at position ${normalizedPos.row},${normalizedPos.col}`);
  }

  if (piece.type !== PieceType.Rook) {
    throw new Error(`Piece at ${normalizedPos.row},${normalizedPos.col} is not a rook`);
  }

  const directions: Position[] = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];

  return getSlidingMoves(board, normalizedPos, color, directions);
}

export function getBishopMoves(board: BoardState, pos: Position, color: Color): Move[] {
  validateBoardState(board);
  const normalizedPos = normalizePosition(pos);
  validateColor(color);

  if (!isInBounds(normalizedPos)) {
    throw new Error(`Position ${normalizedPos.row},${normalizedPos.col} is out of bounds`);
  }

  const piece = getPieceAt(board, normalizedPos);
  if (!piece) {
    throw new Error(`No piece at position ${normalizedPos.row},${normalizedPos.col}`);
  }

  if (piece.type !== PieceType.Bishop) {
    throw new Error(`Piece at ${normalizedPos.row},${normalizedPos.col} is not a bishop`);
  }

  const directions: Position[] = [
    { row: -1, col: -1 },
    { row: -1, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 1 },
  ];

  return getSlidingMoves(board, normalizedPos, color, directions);
}

export function getQueenMoves(board: BoardState, pos: Position, color: Color): Move[] {
  validateBoardState(board);
  const normalizedPos = normalizePosition(pos);
  validateColor(color);

  if (!isInBounds(normalizedPos)) {
    throw new Error(`Position ${normalizedPos.row},${normalizedPos.col} is out of bounds`);
  }

  const piece = getPieceAt(board, normalizedPos);
  if (!piece) {
    throw new Error(`No piece at position ${normalizedPos.row},${normalizedPos.col}`);
  }

  if (piece.type !== PieceType.Queen) {
    throw new Error(`Piece at ${normalizedPos.row},${normalizedPos.col} is not a queen`);
  }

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

  return getSlidingMoves(board, normalizedPos, color, directions);
}

export function getKnightMoves(board: BoardState, pos: Position, color: Color): Move[] {
  validateBoardState(board);
  const normalizedPos = normalizePosition(pos);
  validateColor(color);

  if (!isInBounds(normalizedPos)) {
    throw new Error(`Position ${normalizedPos.row},${normalizedPos.col} is out of bounds`);
  }

  const piece = getPieceAt(board, normalizedPos);
  if (!piece) {
    throw new Error(`No piece at position ${normalizedPos.row},${normalizedPos.col}`);
  }

  if (piece.type !== PieceType.Knight) {
    throw new Error(`Piece at ${normalizedPos.row},${normalizedPos.col} is not a knight`);
  }

  const knightOffsets: Position[] = [
    { row: -2, col: -1 },
    { row: -2, col: 1 },
    { row: -1, col: -2 },
    { row: -1, col: 2 },
    { row: 1, col: -2 },
    { row: 1, col: 2 },
    { row: 2, col: -1 },
    { row: 2, col: 1 },
  ];

  const moves: Move[] = [];

  for (const offset of knightOffsets) {
    const target: Position = {
      row: normalizedPos.row + offset.row,
      col: normalizedPos.col + offset.col,
    };
    if (!isInBounds(target)) continue;

    const targetPiece = getPieceAt(board, target);
    if (targetPiece === null) {
      moves.push(buildMove(normalizedPos, target, piece, null, MoveType.Normal));
    } else if (targetPiece.color !== color) {
      moves.push(buildMove(normalizedPos, target, piece, targetPiece, MoveType.Normal));
    }
  }

  return moves;
}

export function getKingMoves(board: BoardState, pos: Position, color: Color): Move[] {
  validateBoardState(board);
  const normalizedPos = normalizePosition(pos);
  validateColor(color);

  if (!isInBounds(normalizedPos)) {
    throw new Error(`Position ${normalizedPos.row},${normalizedPos.col} is out of bounds`);
  }

  const piece = getPieceAt(board, normalizedPos);
  if (!piece) {
    throw new Error(`No piece at position ${normalizedPos.row},${normalizedPos.col}`);
  }

  if (piece.type !== PieceType.King) {
    throw new Error(`Piece at ${normalizedPos.row},${normalizedPos.col} is not a king`);
  }

  const kingOffsets: Position[] = [
    { row: -1, col: -1 },
    { row: -1, col: 0 },
    { row: -1, col: 1 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 0 },
    { row: 1, col: 1 },
  ];

  const moves: Move[] = [];

  for (const offset of kingOffsets) {
    const target: Position = {
      row: normalizedPos.row + offset.row,
      col: normalizedPos.col + offset.col,
    };
    if (!isInBounds(target)) continue;

    const targetPiece = getPieceAt(board, target);
    if (targetPiece === null) {
      moves.push(buildMove(normalizedPos, target, piece, null, MoveType.Normal));
    } else if (targetPiece.color !== color) {
      moves.push(buildMove(normalizedPos, target, piece, targetPiece, MoveType.Normal));
    }
  }

  const kingsideRow = color === Color.White ? 7 : 0;
  if (!piece.hasMoved && normalizedPos.row === kingsideRow && normalizedPos.col === 4) {
    const kingsideRookPos: Position = { row: kingsideRow, col: 7 };
    const kingsideRook = getPieceAt(board, kingsideRookPos);
    const kingsideEmpty1 = getPieceAt(board, { row: kingsideRow, col: 5 });
    const kingsideEmpty2 = getPieceAt(board, { row: kingsideRow, col: 6 });

    if (
      kingsideRook !== null &&
      kingsideRook.type === PieceType.Rook &&
      kingsideRook.color === color &&
      !kingsideRook.hasMoved &&
      kingsideEmpty1 === null &&
      kingsideEmpty2 === null
    ) {
      const castleTarget: Position = { row: kingsideRow, col: 6 };
      moves.push(buildMove(normalizedPos, castleTarget, piece, null, MoveType.CastleKingside));
    }

    const queensideRookPos: Position = { row: kingsideRow, col: 0 };
    const queensideRook = getPieceAt(board, queensideRookPos);
    const queensideEmpty1 = getPieceAt(board, { row: kingsideRow, col: 1 });
    const queensideEmpty2 = getPieceAt(board, { row: kingsideRow, col: 2 });
    const queensideEmpty3 = getPieceAt(board, { row: kingsideRow, col: 3 });

    if (
      queensideRook !== null &&
      queensideRook.type === PieceType.Rook &&
      queensideRook.color === color &&
      !queensideRook.hasMoved &&
      queensideEmpty1 === null &&
      queensideEmpty2 === null &&
      queensideEmpty3 === null
    ) {
      const castleTarget: Position = { row: kingsideRow, col: 2 };
      moves.push(buildMove(normalizedPos, castleTarget, piece, null, MoveType.CastleQueenside));
    }
  }

  return moves;
}

export function getPseudoLegalMoves(board: BoardState, pos: Position): Move[] {
  validateBoardState(board);
  const normalizedPos = normalizePosition(pos);

  if (!isInBounds(normalizedPos)) {
    throw new Error(`Position ${normalizedPos.row},${normalizedPos.col} is out of bounds`);
  }

  const piece = getPieceAt(board, normalizedPos);
  if (!piece) {
    console.warn(`getPseudoLegalMoves: no piece found at ${normalizedPos.row},${normalizedPos.col}`);
    return [];
  }

  const { color, type } = piece;

  try {
    switch (type) {
      case PieceType.Pawn:
        return getPawnMoves(board, normalizedPos, color);
      case PieceType.Rook:
        return getRookMoves(board, normalizedPos, color);
      case PieceType.Knight:
        return getKnightMoves(board, normalizedPos, color);
      case PieceType.Bishop:
        return getBishopMoves(board, normalizedPos, color);
      case PieceType.Queen:
        return getQueenMoves(board, normalizedPos, color);
      case PieceType.King:
        return getKingMoves(board, normalizedPos, color);
      default: {
        const exhaustiveCheck: never = type;
        throw new Error(`Unknown piece type: ${exhaustiveCheck}`);
      }
    }
  } catch (error) {
    throw new Error(
      `getPseudoLegalMoves failed for piece ${type} at ${normalizedPos.row},${normalizedPos.col}: ${(error as Error).message}`,
      { cause: error }
    );
  }
}